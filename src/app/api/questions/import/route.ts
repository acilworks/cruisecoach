import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.role !== "admin" || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { questions } = body;

    if (!Array.isArray(questions)) {
      return NextResponse.json({ error: "Invalid data format. Expected array of questions." }, { status: 400 });
    }

    // Load active training programs to match trainingProgramId by name
    const activePrograms = await prisma.trainingProgram.findMany({
      where: { isActive: true, isArchived: false }
    });

    const programMap = new Map(activePrograms.map(p => [p.name.toLowerCase().trim(), p.id]));

    let importedCount = 0;
    let skippedCount = 0;

    for (const q of questions) {
      const rawProgram = q["Training Program"] || q.trainingProgram;
      if (!rawProgram) continue;

      const programNameClean = String(rawProgram).toLowerCase().trim();
      const programId = programMap.get(programNameClean);
      
      if (!programId) {
        // Skip rows with unknown programs (should be caught by client validation anyway)
        continue;
      }

      const category = q["Category"] || q.category;
      const difficulty = q["Difficulty"] || q.difficulty;
      const questionText = q["Question (English)"] || q.questionText;
      const questionTextIn = q["Question (Indonesia)"] || q.questionTextIn;
      const sampleAnswer = q["Sample Answer (English)"] || q.sampleAnswer;
      const sampleAnswerIn = q["Sample Answer (Indonesia)"] || q.sampleAnswerIn;
      const keywords = q["Keywords"] || q.keywords;

      if (!questionText || !sampleAnswer || !keywords) {
        continue; // Skip invalid rows
      }

      // Check duplicates: Training Program + Question (English)
      const existing = await prisma.question.findFirst({
        where: {
          trainingProgramId: programId,
          questionText: {
            equals: String(questionText).trim(),
            mode: "insensitive"
          }
        }
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await prisma.question.create({
        data: {
          trainingProgramId: programId,
          category: String(category).trim(),
          difficulty: String(difficulty).trim(),
          questionText: String(questionText).trim(),
          questionTextIn: questionTextIn ? String(questionTextIn).trim() : null,
          sampleAnswer: String(sampleAnswer).trim(),
          sampleAnswerIn: sampleAnswerIn ? String(sampleAnswerIn).trim() : null,
          keywords: String(keywords).trim()
        }
      });

      importedCount++;
    }

    return NextResponse.json({
      success: true,
      importedCount,
      skippedCount,
      errorsCount: 0
    });
  } catch (error) {
    console.error("Error importing questions:", error);
    return NextResponse.json({ error: "Failed to import questions" }, { status: 500 });
  }
}
