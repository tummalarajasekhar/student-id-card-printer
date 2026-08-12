import { auth } from "@/auth";
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PATCH(request: Request) {
    try {
        // 1. Authenticate and Authorize the User
        const session = await auth();
        
        // Ensure only ADMIN or STAFF can update records
        if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
            return NextResponse.json(
                { error: "Unauthorized: Insufficient permissions." }, 
                { status: 403 }
            );
        }

        // 2. Parse the incoming request body
        const body = await request.json();
        const { enrollmentNo, photoUrl } = body;

        // Validate that both required fields were sent from the frontend
        if (!enrollmentNo || !photoUrl) {
            return NextResponse.json(
                { error: "Missing required fields: enrollmentNo and photoUrl are required." }, 
                { status: 400 }
            );
        }

        // 3. Update the database
        // We use parameterized queries ($1, $2) to prevent SQL injection
        await query(
            `UPDATE "Student" 
             SET "photoUrl" = $1, "updatedAt" = CURRENT_TIMESTAMP 
             WHERE "enrollmentNo" = $2`,
            [photoUrl, enrollmentNo]
        );

        // 4. Return success to the frontend
        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error) {
        console.error("Database update error:", error);
        return NextResponse.json(
            { error: "Failed to update the database." }, 
            { status: 500 }
        );
    }
}