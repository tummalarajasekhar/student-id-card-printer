"use client";

import { useState, useMemo } from "react";
import { StudentIdCard } from "@/components/admin/print/id-card";
import { ChevronLeft, Search, CheckSquare } from "lucide-react";
import Link from "next/link";
import { PrintButton } from "./print-button";
import { Button } from "@/components/ui/button";

const CARDS_PER_PAGE = 10;

function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

type Student = {
  enrollmentNo: string;
  fullName: string;
  grade: string;
  contact: string;
  bloodGroup?: string | null;
  photoUrl?: string | null;
};

export default function ClientPrintPortal({ initialStudents }: { initialStudents: Student[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isPrintMode, setIsPrintMode] = useState(false);

  // Search filter
  const filteredStudents = useMemo(() => {
    return initialStudents.filter((student) =>
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.enrollmentNo.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [initialStudents, searchQuery]);

  // Checkbox handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allFilteredIds = filteredStudents.map((s) => s.enrollmentNo);
      setSelectedIds(new Set([...selectedIds, ...allFilteredIds]));
    } else {
      const newSelected = new Set(selectedIds);
      filteredStudents.forEach((s) => newSelected.delete(s.enrollmentNo));
      setSelectedIds(newSelected);
    }
  };

  const handleSelectOne = (enrollmentNo: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(enrollmentNo)) {
      newSelected.delete(enrollmentNo);
    } else {
      newSelected.add(enrollmentNo);
    }
    setSelectedIds(newSelected);
  };

  // ==========================================
  // VIEW 1: PRINT PREVIEW (Triggered by button)
  // ==========================================
  if (isPrintMode) {
    const studentsToPrint = initialStudents.filter((s) => selectedIds.has(s.enrollmentNo));
    const pages = chunkArray(studentsToPrint, CARDS_PER_PAGE);

    return (
      <div className="min-h-screen bg-slate-200">
        {/* Top Control Bar - Increased z-index to z-50 so images do not scroll over it */}
        <div className="no-print sticky top-0 z-50 flex w-full items-center justify-between border-b bg-white p-4 shadow-md">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsPrintMode(false)}
              className="flex items-center text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ChevronLeft className="mr-1 h-4 w-4" /> Back to Selection
            </button>
            <div className="h-6 w-px bg-slate-300" />
            <h1 className="text-lg font-bold text-slate-900">ID Card Print Engine</h1>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
              {studentsToPrint.length} Selected
            </span>
          </div>
          
          <PrintButton />
        </div>

        {/* Printable Area */}
        <div className="mx-auto max-w-[210mm] py-8 print:py-0">
          {pages.map((pageBatch, pageIndex) => (
            <div 
              key={pageIndex} 
              className="page-break-after flex h-[297mm] w-[210mm] flex-wrap content-start justify-center gap-[10mm] bg-white p-[15mm] shadow-lg print:shadow-none overflow-hidden relative z-0"
            >
              {pageBatch.map((student) => (
                <StudentIdCard key={student.enrollmentNo} student={student} />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: SELECTION MODE (Default)
  // ==========================================
  const isAllFilteredSelected = filteredStudents.length > 0 && filteredStudents.every(s => selectedIds.has(s.enrollmentNo));

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/admin" className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center">
                <ChevronLeft className="mr-1 h-4 w-4" /> Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-2">Select IDs to Print</h1>
            <p className="text-muted-foreground">Search and select the student ID cards you wish to generate.</p>
          </div>
          
          <Button
            disabled={selectedIds.size === 0}
            onClick={() => setIsPrintMode(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <CheckSquare className="mr-2 h-4 w-4" />
            Proceed to Print Preview ({selectedIds.size})
          </Button>
        </div>

        {/* Search and Table Card */}
        <div className="rounded-lg border bg-white shadow-sm overflow-hidden relative z-0">
          <div className="p-4 border-b bg-slate-50/50 relative z-10">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or enrollment number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 relative z-10"
              />
            </div>
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            <table className="w-full text-left text-sm text-slate-600 relative">
              <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-sm text-xs uppercase text-slate-700 shadow-sm z-20">
                <tr>
                  <th className="p-4 w-12">
                    <input
                      type="checkbox"
                      checked={isAllFilteredSelected}
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="p-4 font-semibold">Enrollment No</th>
                  <th className="p-4 font-semibold">Full Name</th>
                  <th className="p-4 font-semibold">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr 
                      key={student.enrollmentNo} 
                      className={`hover:bg-slate-50 transition-colors ${selectedIds.has(student.enrollmentNo) ? 'bg-blue-50/50' : ''}`}
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(student.enrollmentNo)}
                          onChange={() => handleSelectOne(student.enrollmentNo)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="p-4 font-medium text-slate-900">{student.enrollmentNo}</td>
                      <td className="p-4">{student.fullName}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                          {student.grade}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      No students found matching "{searchQuery}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}