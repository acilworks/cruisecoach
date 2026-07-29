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
      orderBy: { createdAt: "asc" },
      include: {
        trainingProgram: true,
        answers: true,
      },
    });

    if (sessions.length === 0) {
      return NextResponse.json({
        totalSessions: 0,
        averageScore: 0,
        categoryAverages: {
          grammar: 0,
          vocabulary: 0,
          fluency: 0,
          relevance: 0,
          confidence: 0,
        },
        scoreHistory: [],
        commonMistakes: [],
      });
    }

    // Calculations
    const totalSessions = sessions.length;
    const overallScoreSum = sessions.reduce((sum, s) => sum + s.overallScore, 0);
    const averageScore = Math.round(overallScoreSum / totalSessions);

    // Category averages
    let totalAnswers = 0;
    let grammarSum = 0;
    let vocabularySum = 0;
    let fluencySum = 0;
    let relevanceSum = 0;
    let confidenceSum = 0;

    const mistakeCounts: { [key: string]: number } = {};

    sessions.forEach((s) => {
      s.answers.forEach((a) => {
        totalAnswers++;
        grammarSum += a.grammarScore;
        vocabularySum += a.vocabularyScore;
        fluencySum += a.fluencyScore;
        relevanceSum += a.relevanceScore;
        confidenceSum += a.confidenceScore;

        // Parse and count mistakes
        try {
          const mistakesList = JSON.parse(a.mistakes) as string[];
          if (Array.isArray(mistakesList)) {
            mistakesList.forEach((m) => {
              if (m && m.trim().length > 0) {
                // Normalize slightly to avoid duplicate counts of spacing/casing
                const normalized = m.trim().replace(/^-\s*/, ""); 
                mistakeCounts[normalized] = (mistakeCounts[normalized] || 0) + 1;
              }
            });
          }
        } catch {
          // ignore parsing error
        }
      });
    });

    const categoryAverages = {
      grammar: totalAnswers > 0 ? Math.round(grammarSum / totalAnswers) : 0,
      vocabulary: totalAnswers > 0 ? Math.round(vocabularySum / totalAnswers) : 0,
      fluency: totalAnswers > 0 ? Math.round(fluencySum / totalAnswers) : 0,
      relevance: totalAnswers > 0 ? Math.round(relevanceSum / totalAnswers) : 0,
      confidence: totalAnswers > 0 ? Math.round(confidenceSum / totalAnswers) : 0,
    };

    // Score history for trends chart
    const scoreHistory = sessions.map((s) => ({
      id: s.id,
      role: s.trainingProgram?.name || "Mock Interview",
      score: s.overallScore,
      date: s.createdAt.toISOString().split("T")[0],
    }));

    // Common mistakes sorted by frequency
    const commonMistakes = Object.entries(mistakeCounts)
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Return top 10 mistakes

    return NextResponse.json({
      totalSessions,
      averageScore,
      categoryAverages,
      scoreHistory,
      commonMistakes,
    });
  } catch (error) {
    console.error("Error generating analytics:", error);
    return NextResponse.json({ error: "Failed to generate analytics" }, { status: 500 });
  }
}
