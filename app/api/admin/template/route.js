import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { REQUIRED_HEADERS, OPTIONAL_HEADERS } from "@/lib/validations/excel";

export async function GET() {
  const session = await auth();
  
  if (session?.user?.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Combine headers and add sample rows to guide the user
  const headers = [...REQUIRED_HEADERS, ...OPTIONAL_HEADERS];
  const sampleData = [
    ["24KIS020284", "John Doe", "Grade X B", "6305336735", "O+"],
    ["24KIS020285", "Jane Smith", "Grade IX A", "9876543210", "A-"],
    ["24KIS020286", "Alice Johnson", "Grade X A", "1234567890", ""], // Shows BloodGroup is optional
  ];

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Disposition": 'attachment; filename="Student_Import_Template.xlsx"',
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  });
}