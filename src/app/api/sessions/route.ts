import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET() {
  try {
    const sessions = await prisma.interviewSession.findMany({
      orderBy: { createdAt: "desc" },
      include: {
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
    const body = await request.json();
    const { role, overallScore, answers } = body;

    if (!role || overallScore === undefined || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const session = await prisma.interviewSession.create({
      data: {
        role,
        overallScore: Math.round(overallScore),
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
