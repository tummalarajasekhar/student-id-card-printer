"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateOwnPhoto(photoUrl: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT" || !session.user.enrollmentNo) {
    throw new Error("Unauthorized or missing enrollment linkage.");
  }

  try {
    await query(
      `UPDATE "Student" SET "photoUrl" = $1, "updatedAt" = NOW() WHERE "enrollmentNo" = $2`,
      [photoUrl, session.user.enrollmentNo]
    );

    // Revalidate the student dashboard so the new image renders immediately
    revalidatePath("/student");
    return { success: true };
  } catch (error) {
    console.error("Failed to update student photo:", error);
    return { success: false, error: "Failed to sync photo to your profile." };
  }
}