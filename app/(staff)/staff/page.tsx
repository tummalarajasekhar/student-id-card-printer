import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Role } from "@/lib/types";
import { BulkPhotoMatcher } from "@/components/admin/bulk-photo-matcher";
import { ExcelUploader } from "@/components/admin/excel-uploader";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { ManualEntryForm } from "./manual-entry-form";
import { query } from "@/lib/db"; // Add DB import
import { StudentDataView } from "./student-data-view"; // We will create this next

export default async function StaffDashboard() {
  const session = await auth();
  if (!session || session.user.role !== Role.STAFF) redirect("/auth/login");

  // Fetch all students for the database view
  const res = await query(`SELECT * FROM "Student" ORDER BY "enrollmentNo" ASC`);
  
  const students = res.rows as {
    enrollmentNo: string;
    fullName: string;
    grade: string;
    contact: string;
    bloodGroup?: string | null;
    photoUrl?: string | null;
  }[];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Staff Portal</h1>
            <p className="text-muted-foreground">Manage student data and ID photos.</p>
          </div>
          <Link href="/api/auth/signout" className="text-sm font-medium text-destructive hover:underline flex items-center gap-2">
            <LogOut className="h-4 w-4" /> Sign Out
          </Link>
        </div>

        {/* Data Entry Section */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-800">1. Bulk Student Upload</h2>
            <ExcelUploader />
          </div>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-800">2. Manual Student Entry</h2>
            <ManualEntryForm />
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* Photo Matcher Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-800">3. Bulk Photo Upload</h2>
          <BulkPhotoMatcher />
        </div>

        <hr className="border-slate-200" />

        {/* NEW: Database View Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-800">4. Student Database View</h2>
          <StudentDataView initialStudents={students} />
        </div>

      </div>
    </div>
  );
}