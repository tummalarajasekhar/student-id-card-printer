"use client";

import { useState, useEffect } from "react";
import { getStudentsList } from "@/app/actions/admin-management";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2 } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce"; // Assume standard debounce hook
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type StudentRecord = Awaited<ReturnType<typeof getStudentsList>>[0];

export function StudentTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStudents() {
      setIsLoading(true);
      try {
        const data = await getStudentsList(debouncedSearch);
        setStudents(data);
      } catch (error) {
        console.error("Failed to fetch students:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStudents();
  }, [debouncedSearch]);

  return (
    <div className="space-y-4">
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by Name, ID, or Grade..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Photo</TableHead>
              <TableHead>Enrollment No</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  No students found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src={student.photoUrl || undefined} className="object-cover" />
                      <AvatarFallback>{student.fullName.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-mono font-medium">{student.enrollmentNo}</TableCell>
                  <TableCell className="font-semibold">{student.fullName}</TableCell>
                  <TableCell>{student.grade}</TableCell>
                  <TableCell>{student.contact}</TableCell>
                  <TableCell>
                    {student.photoUrl ? (
                      <Badge variant="default" className="bg-green-600">Complete</Badge>
                    ) : (
                      <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">Needs Photo</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}