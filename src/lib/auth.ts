import { createHash } from "crypto";
import { cookies } from "next/headers";
import prisma from "@/lib/db";

export function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export async function getUserFromCookies(): Promise<{
  id: string;
  username: string;
  name: string;
  role: string;
  status: string;
  defaultTrainingProgramId: string | null;
} | null> {
  try {
    const cookieStore = await cookies();
    const userIdCookie = cookieStore.get("userId");

    if (!userIdCookie?.value) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: userIdCookie.value },
      select: { id: true, username: true, name: true, role: true, status: true, defaultTrainingProgramId: true },
    });

    return user;
  } catch {
    return null;
  }
}
