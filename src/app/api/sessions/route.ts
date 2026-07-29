import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Account is not active." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const programId = searchParams.get("programId");

    const sessions = await prisma.interviewSession.findMany({
      where: { 
        userId: user.id,
        trainingProgramId: programId || undefined
      },
      orderBy: { createdAt: "desc" },
      include: {
        trainingProgram: true,
        answers: {
          include: {
            question: true,
          },
        },
      },
    });
    return NextResponse.json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }
}

interface IncomingAnswer {
  questionId: string;
  userTranscript: string;
  grammarScore: number;
  vocabularyScore: number;
  fluencyScore: number;
  relevanceScore: number;
  confidenceScore: number;
  feedback: string;
  suggestedAnswer: string;
  overallScore: number;
  mistakes?: string[];
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Account is not active." }, { status: 403 });
    }
    const body = await request.json();
    const { trainingProgramId, overallScore, answers } = body;

    if (!trainingProgramId || overallScore === undefined || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const session = await prisma.interviewSession.create({
      data: {
        trainingProgramId,
        overallScore: Math.round(overallScore),
        userId: user.id,
        answers: {
          create: (answers as IncomingAnswer[]).map((a) => ({
            questionId: a.questionId,
            userTranscript: a.userTranscript,
            grammarScore: Math.round(a.grammarScore),
            vocabularyScore: Math.round(a.vocabularyScore),
            fluencyScore: Math.round(a.fluencyScore),
            relevanceScore: Math.round(a.relevanceScore),
            confidenceScore: Math.round(a.confidenceScore),
            feedback: a.feedback,
            suggestedAnswer: a.suggestedAnswer,
            overallScore: Math.round(a.overallScore),
            mistakes: JSON.stringify(a.mistakes || []),
          })),
        },
      },
      include: {
        answers: true,
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json({ error: "Failed to save interview session" }, { status: 500 });
  }
}
