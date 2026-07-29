import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";

async function getAdminUser() {
  const user = await getUserFromCookies();
  if (!user || user.role !== "admin" || user.status !== "ACTIVE") {
    return null;
  }
  return user;
}

export async function GET() {
  try {
    const admin = await getAdminUser();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    // Fetch all programs including question counts
    const programs = await prisma.trainingProgram.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });

    return NextResponse.json(programs);
  } catch (error) {
    console.error("Error fetching admin programs:", error);
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAdminUser();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: "Program name is required" }, { status: 400 });
    }

    // Check if name already exists
    const existing = await prisma.trainingProgram.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json({ error: "A program with this name already exists" }, { status: 409 });
    }

    const newProgram = await prisma.trainingProgram.create({
      data: { name, description },
    });

    return NextResponse.json(newProgram, { status: 201 });
  } catch (error) {
    console.error("Error creating program:", error);
    return NextResponse.json({ error: "Failed to create program" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await getAdminUser();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, description, isActive, isArchived } = body;

    if (!id) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }

    const existing = await prisma.trainingProgram.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    // If changing name, check uniqueness
    if (name && name !== existing.name) {
      const duplicate = await prisma.trainingProgram.findUnique({
        where: { name },
      });
      if (duplicate) {
        return NextResponse.json({ error: "A program with this name already exists" }, { status: 409 });
      }
    }

    const updated = await prisma.trainingProgram.update({
      where: { id },
      data: {
        name: name !== undefined ? name : undefined,
        description: description !== undefined ? description : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
        isArchived: isArchived !== undefined ? isArchived : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating program:", error);
    return NextResponse.json({ error: "Failed to update program" }, { status: 500 });
  }
}
