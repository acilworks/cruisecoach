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

    const questions = await prisma.question.findMany({
      where: programId ? { trainingProgramId: programId } : undefined,
      orderBy: { createdAt: "asc" },
      include: { trainingProgram: true }
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.role !== "admin" || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { trainingProgramId, category, difficulty, questionText, questionTextIn, sampleAnswer, sampleAnswerIn, keywords } = body;

    if (!trainingProgramId || !category || !difficulty || !questionText || !sampleAnswer || !keywords) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const question = await prisma.question.create({
      data: {
        trainingProgramId,
        category,
        difficulty,
        questionText,
        questionTextIn: questionTextIn || null,
        sampleAnswer,
        sampleAnswerIn: sampleAnswerIn || null,
        keywords,
      },
    });

    return NextResponse.json(question, { status: 201 });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.role !== "admin" || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, trainingProgramId, category, difficulty, questionText, questionTextIn, sampleAnswer, sampleAnswerIn, keywords } = body;

    if (!id || !trainingProgramId || !category || !difficulty || !questionText || !sampleAnswer || !keywords) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const question = await prisma.question.update({
      where: { id },
      data: {
        trainingProgramId,
        category,
        difficulty,
        questionText,
        questionTextIn: questionTextIn || null,
        sampleAnswer,
        sampleAnswerIn: sampleAnswerIn || null,
        keywords,
      },
    });

    return NextResponse.json(question);
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.role !== "admin" || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing question ID" }, { status: 400 });
    }

    await prisma.question.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 });
  }
}
