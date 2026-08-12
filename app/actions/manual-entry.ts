"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import { Role } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function addStudentManually(formData: FormData) {
  const session = await auth();
  if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
    return { success: false, error: "Unauthorized" };
  }

  const enrollmentNo = formData.get("enrollmentNo") as string;
  const fullName = formData.get("fullName") as string;
  const grade = formData.get("grade") as string;
  const contact = formData.get("contact") as string;
  const bloodGroup = formData.get("bloodGroup") as string;

  try {
    await query(
      `INSERT INTO "Student" ("enrollmentNo", "fullName", grade, contact, "bloodGroup") 
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT ("enrollmentNo") 
       DO UPDATE SET 
          "fullName" = EXCLUDED."fullName",
          grade = EXCLUDED.grade,
          contact = EXCLUDED.contact,
          "bloodGroup" = EXCLUDED."bloodGroup",
          "updatedAt" = NOW()`,
      [enrollmentNo, fullName, grade, contact, bloodGroup || null]
    );

    revalidatePath("/staff");
    return { success: true, message: "Student record saved successfully." };
  } catch (error) {
    return { success: false, error: "Failed to save student record." };
  }
}