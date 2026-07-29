import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await prisma.interviewSession.findUnique({
      where: { id },
      include: {
        trainingProgram: true,
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Parse mistakes JSON in the answers
    const formattedAnswers = session.answers.map((answer) => {
      let mistakesArray = [];
      try {
        mistakesArray = JSON.parse(answer.mistakes);
      } catch (e) {
        console.warn("Failed to parse mistakes JSON", e);
      }
      return {
        ...answer,
        mistakes: mistakesArray,
      };
    });

    return NextResponse.json({
      ...session,
      answers: formattedAnswers,
    });
  } catch (error) {
    console.error("Error fetching session details:", error);
    return NextResponse.json({ error: "Failed to fetch session details" }, { status: 500 });
  }
}
