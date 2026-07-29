import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getUserFromCookies();
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Forbidden. Account not active." }, { status: 403 });
    }

    const programs = await prisma.trainingProgram.findMany({
      where: { isActive: true, isArchived: false },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(programs);
  } catch (error) {
    console.error("Error fetching programs:", error);
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}
