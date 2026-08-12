import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import ClientPrintPortal from "./client-portal";

export default async function BulkPrintPortal() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    redirect("/auth/login");
  }

  // Fetch all students using raw SQL
  const res = await query(`SELECT * FROM "Student" ORDER BY "enrollmentNo" ASC`);
  
  const students = res.rows as {
    enrollmentNo: string;
    fullName: string;
    grade: string;
    contact: string;
    bloodGroup?: string | null;
    photoUrl?: string | null;
  }[];

  // Pass data to the client component for selection and printing
  return <ClientPrintPortal initialStudents={students} />;
}