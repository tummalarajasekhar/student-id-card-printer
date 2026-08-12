"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { uploadStudentExcel } from "@/app/actions/excel";
import { toast } from "sonner";
import { Loader2, FileSpreadsheet } from "lucide-react";

export function ExcelUploader() {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    const file = formData.get("file") as File;
    
    if (!file || file.size === 0) {
      toast.error("Please select a valid Excel file.");
      return;
    }

    setIsUploading(true);
    
    try {
      const result = await uploadStudentExcel(formData);
      
      if (result.success) {
        toast.success(result.message);
        if (fileInputRef.current) fileInputRef.current.value = ""; // Clear the file input
      } else {
        toast.error(result.error);
        if (result.details) {
          // If there are row-specific validation errors, log them so you can see what failed
          console.error("Excel Row Validation Errors:", result.details);
          toast.error("Some rows failed validation. Check the browser console for details.");
        }
      }
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("A critical error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="flex flex-col space-y-2">
            <Input 
              id="excel-file" 
              name="file" 
              type="file" 
              accept=".xlsx, .xls" 
              ref={fileInputRef}
              required 
            />
            <p className="text-xs text-muted-foreground">
              Required headers: <span className="font-semibold">EnrollmentNo, FullName, Grade, Contact</span>. (BloodGroup is optional).
            </p>
          </div>
          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white" disabled={isUploading}>
            {isUploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="mr-2 h-4 w-4" />
            )}
            Upload Excel File
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}