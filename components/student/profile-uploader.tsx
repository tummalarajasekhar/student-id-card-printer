"use client";

import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Camera, Loader2 } from "lucide-react";
import { getPresignedUrl } from "@/app/actions/upload";
import { updateOwnPhoto } from "@/app/actions/student-self";
import { toast } from "sonner";

interface ProfileUploaderProps {
  currentPhotoUrl: string | null;
  enrollmentNo: string;
  fullName: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function ProfileUploader({ currentPhotoUrl, enrollmentNo, fullName }: ProfileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Create initials for Avatar fallback
  const initials = fullName.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error("Only JPEG and PNG images are allowed.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      // 1. Get Presigned URL
      const presignedData = await getPresignedUrl(file.name, file.type, file.size, enrollmentNo);
      
      if (!presignedData.success || !presignedData.signedUrl || !presignedData.publicUrl) {
        throw new Error(presignedData.error || "Failed to initiate upload.");
      }

      // 2. Upload directly to Cloudflare R2 via XHR
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200) resolve();
          else reject(new Error("R2 upload failed."));
        };
        xhr.onerror = () => reject(new Error("Network error during upload."));

        xhr.open("PUT", presignedData.signedUrl);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.send(file);
      });

      // 3. Sync public URL to Neon DB
      const dbSync = await updateOwnPhoto(presignedData.publicUrl);
      if (!dbSync.success) throw new Error(dbSync.error);

      toast.success("Profile picture updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "An error occurred during upload.");
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <Avatar className="h-32 w-32 border-4 border-slate-100 shadow-md transition-all">
          <AvatarImage src={currentPhotoUrl || undefined} alt={fullName} className="object-cover" />
          <AvatarFallback className="text-3xl bg-slate-200 text-slate-600">{initials}</AvatarFallback>
        </Avatar>

        {/* Hover overlay for changing picture */}
        <label 
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:cursor-not-allowed"
          htmlFor="avatar-upload"
        >
          <Camera className="mb-1 h-6 w-6" />
          <span className="text-xs font-medium">Change</span>
        </label>
        
        <input
          id="avatar-upload"
          type="file"
          accept="image/jpeg, image/png"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
          disabled={isUploading}
        />
      </div>

      {isUploading && (
        <div className="w-full max-w-[200px] space-y-2 text-center">
          <Progress value={progress} className="h-2 w-full" />
          <p className="text-xs text-muted-foreground animate-pulse">
            Uploading... {progress}%
          </p>
        </div>
      )}
    </div>
  );
}   