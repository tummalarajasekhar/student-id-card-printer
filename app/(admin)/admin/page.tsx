import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Role } from "@/lib/types";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { ExcelUploader } from "@/components/admin/excel-uploader";
import { BulkPhotoMatcher } from "@/components/admin/bulk-photo-matcher";
import { ManualEntryForm } from "@/app/(staff)/staff/manual-entry-form";
import { LogOut, Printer } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  const session = await auth();
  if (!session || session.user.role !== Role.ADMIN) redirect("/auth/login");

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
            <p className="text-muted-foreground">Full system access and ID printing.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/print">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Printer className="mr-2 h-4 w-4" /> Print ID Cards
              </Button>
            </Link>
            <Link href="/api/auth/signout" className="text-sm font-medium text-destructive hover:underline flex items-center gap-2">
              <LogOut className="h-4 w-4" /> Sign Out
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Column 1: System Management */}
          <div className="space-y-8 lg:col-span-1">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-800">User Management</h2>
              <CreateUserForm />
            </div>
          </div>

          {/* Column 2 & 3: Student Data Operations */}
          <div className="space-y-8 lg:col-span-2">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-800">Bulk Upload</h2>
                <ExcelUploader />
              </div>
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-800">Manual Entry</h2>
                <ManualEntryForm />
              </div>
            </div>

            <hr className="border-slate-200" />

            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-800">Bulk Photo Upload</h2>
              <BulkPhotoMatcher />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}