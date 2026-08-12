import { Pool } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  console.error("Error: DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  console.log("⏳ Seeding Admin and Staff accounts into Neon database...");

  try {
    // Generate secure bcrypt hashes for the test passwords
    const adminPasswordHash = await bcrypt.hash("admin123", 10);
    const staffPasswordHash = await bcrypt.hash("staff123", 10);

    // 1. Create or Update the ADMIN Account
    // We use ON CONFLICT to update the password/role if the email already exists
    await pool.query(`
      INSERT INTO "User" ("email", "passwordHash", "role")
      VALUES ('admin@school.com', $1, 'ADMIN')
      ON CONFLICT ("email") 
      DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", role = EXCLUDED.role;
    `, [adminPasswordHash]);

    // 2. Create or Update the STAFF Account
    await pool.query(`
      INSERT INTO "User" ("email", "passwordHash", "role")
      VALUES ('staff@school.com', $1, 'STAFF')
      ON CONFLICT ("email") 
      DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", role = EXCLUDED.role;
    `, [staffPasswordHash]);

    console.log("✅ Seeding complete!\n");
    console.log("=========================================");
    console.log("👑 ADMIN ACCOUNT:");
    console.log("   Email:    admin@school.com");
    console.log("   Password: admin123");
    console.log("   Access:   Full Access (Setup, Print, Uploads)");
    console.log("=========================================");
    console.log("📋 STAFF ACCOUNT:");
    console.log("   Email:    staff@school.com");
    console.log("   Password: staff123");
    console.log("   Access:   Data Entry & Photo Upload Only");
    console.log("=========================================\n");

  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await pool.end();
  }
}

seed();