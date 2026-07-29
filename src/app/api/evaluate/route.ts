import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { evaluateAnswer } from "@/lib/ollama";
import { getUserFromCookies } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Account is not active." }, { status: 403 });
    }

    const body = await request.json();
    const { questionId, userTranscript } = body;

    if (!questionId) {
      return NextResponse.json({ error: "Question ID is required" }, { status: 400 });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { trainingProgram: true },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const programName = question.trainingProgram?.name || "Cruise Candidate";

    const evaluation = await evaluateAnswer(
      programName,
      question.questionText,
      question.sampleAnswer,
      question.keywords,
      userTranscript || ""
    );

    return NextResponse.json({
      questionId,
      evaluation,
    });
  } catch (error) {
    console.error("Error evaluating answer:", error);
    return NextResponse.json({ error: "Failed to evaluate answer" }, { status: 500 });
  }
}
