import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { evaluateAnswer } from "@/lib/ollama";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { questionId, userTranscript, role } = body;

    if (!questionId || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const evaluation = await evaluateAnswer(
      role,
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
