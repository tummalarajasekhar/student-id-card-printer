import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Initialize the Cloudflare R2 client
const s3Client = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY_ID as string,
        secretAccessKey: process.env.CLOUDFLARE_SECRET_ACCESS_KEY as string,
    },
    // Bypass AWS SDK checksums to prevent Cloudflare R2 compatibility errors
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
});

export async function POST(request: Request) {
    try {
        // 1. Authenticate and Authorize the User
        const session = await auth();
        
        // Ensure the user is logged in and is either an ADMIN or STAFF
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
            return NextResponse.json(
                { error: "Unauthorized: Insufficient permissions to upload files." }, 
                { status: 403 }
            );
        }

        // 2. Parse the incoming request body
        const body = await request.json();
        
        // Normalize the input so it always becomes an array, even if it's just one file
        let fileList: { name: string, type: string }[] = [];
        
        if (body.files && Array.isArray(body.files)) {
            fileList = body.files; // It's already an array (Bulk upload)
        } else if (body.files && !Array.isArray(body.files)) {
            fileList = [body.files]; // It's a single object passed as 'files'
        } else if (body.file) {
            fileList = [body.file]; // It's a single object passed as 'file'
        }

        // Validate that we successfully extracted at least one file
        if (fileList.length === 0) {
            return NextResponse.json(
                { error: "Bad Request: A file object or an array of file objects is required." }, 
                { status: 400 }
            );
        }

        // 3. Generate pre-signed URLs concurrently for all requested files
        const uploadUrls = await Promise.all(
            fileList.map(async (file) => {
                const command = new PutObjectCommand({
                    Bucket: process.env.CLOUDFLARE_BUCKET_NAME,
                    Key: `student-photos/${file.name}`,
                    // Injecting the ContentType ensures the Cloudflare signature matches the frontend upload
                    ContentType: file.type, 
                });

                // Generate a URL valid for 1 hour
                const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
                
                // Return an object pairing the original filename with its upload URL
                return { 
                    filename: file.name, 
                    uploadUrl: url 
                };
            })
        );

        // 4. Return the array of URLs to the frontend
        return NextResponse.json({ urls: uploadUrls }, { status: 200 });

    } catch (error) {
        console.error("Presigned URL generation error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" }, 
            { status: 500 }
        );
    }
}