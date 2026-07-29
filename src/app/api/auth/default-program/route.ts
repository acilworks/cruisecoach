import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const user = await getUserFromCookies();
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { programId } = body;

    if (programId) {
      const program = await prisma.trainingProgram.findUnique({
        where: { id: programId },
      });
      if (!program) {
        return NextResponse.json({ error: "Program not found" }, { status: 404 });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        defaultTrainingProgramId: programId || null,
      },
    });

    return NextResponse.json({ message: "Default program preference updated successfully" });
  } catch (error) {
    console.error("Error setting default program:", error);
    return NextResponse.json({ error: "Failed to update preference" }, { status: 500 });
  }
}
