"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { addStudentManually } from "@/app/actions/manual-entry";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function ManualEntryForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const res = await addStudentManually(formData);
    
    if (res.success) {
      toast.success(res.message);
      (e.target as HTMLFormElement).reset();
    } else {
      toast.error(res.error);
    }
    setIsSubmitting(false);
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="enrollmentNo">Enrollment No. (Required)</Label>
              <Input id="enrollmentNo" name="enrollmentNo" required placeholder="e.g. 24KIS020284" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name (Required)</Label>
              <Input id="fullName" name="fullName" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade">Grade (Required)</Label>
              <Input id="grade" name="grade" required placeholder="Grade X B" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact Number (Required)</Label>
              <Input id="contact" name="contact" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bloodGroup">Blood Group (Optional)</Label>
            <Input id="bloodGroup" name="bloodGroup" placeholder="e.g. O+" />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save Student Details
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}