"use client";

import { useState, useMemo } from "react";
import { Search, CheckCircle2, XCircle } from "lucide-react";

type Student = {
  enrollmentNo: string;
  fullName: string;
  grade: string;
  contact: string;
  bloodGroup?: string | null;
  photoUrl?: string | null;
};

export function StudentDataView({ initialStudents }: { initialStudents: Student[] }) {
  const [searchQuery, setSearchQuery] = useState("");

  // Search filter for enrollment number or name
  const filteredStudents = useMemo(() => {
    return initialStudents.filter((student) =>
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.enrollmentNo.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [initialStudents, searchQuery]);

  return (
    <div className="rounded-lg border bg-white shadow-sm overflow-hidden">
      
      {/* Search Bar */}
      <div className="p-4 border-b bg-slate-50/50">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or enrollment number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="max-h-[500px] overflow-y-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-sm text-xs uppercase text-slate-700 shadow-sm z-10">
            <tr>
              <th className="p-4 font-semibold">Enrollment No</th>
              <th className="p-4 font-semibold">Full Name</th>
              <th className="p-4 font-semibold">Grade</th>
              <th className="p-4 font-semibold">Contact</th>
              <th className="p-4 font-semibold text-center">Photo Present</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.enrollmentNo} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-900">{student.enrollmentNo}</td>
                  <td className="p-4">{student.fullName}</td>
                  <td className="p-4">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                      {student.grade}
                    </span>
                  </td>
                  <td className="p-4">{student.contact}</td>
                  <td className="p-4 text-center">
                    {/* Logic to check if photoUrl exists */}
                    {student.photoUrl ? (
                      <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                        <CheckCircle2 className="h-4 w-4" /> Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                        <XCircle className="h-4 w-4" /> No
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No students found matching "{searchQuery}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}