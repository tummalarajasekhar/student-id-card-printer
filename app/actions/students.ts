"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import { Role } from "@/lib/types";

export async function getAllStudentsMinimal() {
  const session = await auth();
  if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
    throw new Error("Unauthorized");
  }
  const res = await query(`SELECT "enrollmentNo", "fullName" FROM "Student" ORDER BY "enrollmentNo" ASC`);
  return res.rows as { enrollmentNo: string; fullName: string }[];
}

export async function updateStudentPhoto(enrollmentNo: string, photoUrl: string) {
  const session = await auth();
  if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
    throw new Error("Unauthorized");
  }
  await query(
    `UPDATE "Student" SET "photoUrl" = $1, "updatedAt" = NOW() WHERE "enrollmentNo" = $2`,
    [photoUrl, enrollmentNo]
  );
  return { success: true };
}