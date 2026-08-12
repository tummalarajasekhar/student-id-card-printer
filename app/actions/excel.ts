"use server";

import * as XLSX from "xlsx";
import { auth } from "@/auth";
import { query } from "@/lib/db";
import { REQUIRED_HEADERS, StudentExcelRowSchema, StudentExcelRow } from "@/lib/validations/excel";

export async function uploadStudentExcel(formData: FormData) {
  try {
    const session = await auth();
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return { success: false, error: "Unauthorized access." };
    }

    const file = formData.get("file") as File | null;
    if (!file) return { success: false, error: "No file provided in the request." };

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const rawDataArray = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    if (rawDataArray.length === 0) return { success: false, error: "The uploaded Excel file is empty." };

    const uploadedHeaders = rawDataArray[0] as string[];
    const missingHeaders = REQUIRED_HEADERS.filter((h) => !uploadedHeaders.includes(h));

    if (missingHeaders.length > 0) {
      return { success: false, error: `Import rejected. Missing required headers: ${missingHeaders.join(", ")}` };
    }

    const jsonData = XLSX.utils.sheet_to_json(sheet);
    const validStudents: StudentExcelRow[] = [];
    const validationErrors: string[] = [];

    jsonData.forEach((row, index) => {
      const parsedRow = StudentExcelRowSchema.safeParse(row);
      if (!parsedRow.success) {
        const rowErrors = parsedRow.error.errors.map(err => err.message).join(" | ");
        validationErrors.push(`Row ${index + 2}: ${rowErrors}`);
      } else {
        validStudents.push(parsedRow.data);
      }
    });

    if (validationErrors.length > 0) {
      return { success: false, error: "Row validation failed. Fix errors and try again.", details: validationErrors };
    }

    // Database Ingestion using native SQL Upsert loop
    for (const student of validStudents) {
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
        [student.EnrollmentNo, student.FullName, student.Grade, student.Contact, student.BloodGroup]
      );
    }

    return { success: true, message: `Successfully processed ${validStudents.length} student records.` };

  } catch (error) {
    console.error("Excel Upload Error:", error);
    return { success: false, error: "An unexpected error occurred during ingestion." };
  }
}