"use server";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client } from "@/lib/r2";
import { auth } from "@/auth";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function getPresignedUrl(
  fileName: string, 
  contentType: string, 
  fileSize: number,
  enrollmentNo: string
) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  // Authorization Check: Only Admins can bulk upload for others. 
  // Students can only upload for their own enrollment number.
  if (session.user.role === "STUDENT" && session.user.enrollmentNo !== enrollmentNo) {
    throw new Error("Forbidden: Cannot upload photos for other students.");
  }

  if (!ALLOWED_MIME_TYPES.includes(contentType)) {
    throw new Error("Invalid file type. Only JPEG, PNG, and WebP are allowed.");
  }

  if (fileSize > MAX_FILE_SIZE) {
    throw new Error("File exceeds the 5MB size limit.");
  }

  // Sanitize filename to prevent directory traversal (e.g., generating a secure UUID)
  const extension = fileName.split(".").pop();
  const secureFileName = `student-photos/${enrollmentNo}-${crypto.randomBytes(8).toString('hex')}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: secureFileName,
    ContentType: contentType,
    ContentLength: fileSize,
  });

  try {
    const signedUrl = await getSignedUrl(r2Client, command, { expiresIn: 60 }); // Valid for 60 seconds
    
    // Construct the public URL that will be saved to the database after successful upload
    const publicUrl = `${process.env.R2_PUBLIC_DOMAIN}/${secureFileName}`;

    return { success: true, signedUrl, publicUrl };
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return { success: false, error: "Failed to generate upload URL" };
  }
}