"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Role } from "@/lib/types";

// Schema for User Creation (Only Admin/Staff, no enrollment numbers)
const CreateUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.nativeEnum(Role),
});

export async function createUser(formData: z.infer<typeof CreateUserSchema>) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = CreateUserSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message };
  }

  const { email, password, role } = parsed.data;

  try {
    // Check if email already exists
    const existingUser = await query(`SELECT id FROM "User" WHERE email = $1 LIMIT 1`, [email]);
    if (existingUser.rowCount && existingUser.rowCount > 0) {
      return { success: false, error: "Email already in use." };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Insert new user
    await query(
      `INSERT INTO "User" (email, "passwordHash", role) VALUES ($1, $2, $3)`,
      [email, passwordHash, role]
    );

    revalidatePath("/admin");
    return { success: true, message: `${role} account created successfully.` };
  } catch (error) {
    console.error("User creation error:", error);
    return { success: false, error: "Failed to create user account." };
  }
}

// ... Keep your existing getStudentsList function below this ...

// Fetch Students for Data Table (with search)
export async function getStudentsList(search: string = "") {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  // ILIKE is PostgreSQL's case-insensitive search. 
  // We wrap the search term in % wildcards for partial matching.
  const searchTerm = `%${search}%`;

  const res = await query(
    `SELECT id, "enrollmentNo", "fullName", grade, contact, "photoUrl" 
     FROM "Student" 
     WHERE "fullName" ILIKE $1 
        OR "enrollmentNo" ILIKE $1 
        OR grade ILIKE $1 
     ORDER BY "createdAt" DESC 
     LIMIT 50`,
    [searchTerm]
  );

  return res.rows;
}