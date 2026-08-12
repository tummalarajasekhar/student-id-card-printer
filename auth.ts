import NextAuth, { DefaultSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { Role } from "@/lib/types";

// Type augmentation for NextAuth v5 custom session & JWT fields
declare module "next-auth" {
  interface User {
    role?: Role;
  }
  interface Session {
    user: {
      role?: Role;
    } & DefaultSession["user"];
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log("⚠️ Auth Debug: Missing email or password in request.");
          return null;
        }

        const emailStr = credentials.email as string;
        const passStr = credentials.password as string;

        console.log(`🔍 Auth Debug: Attempting lookup for email: "${emailStr}"`);

        try {
          // Fetch user from Neon via raw SQL (enrollmentNo removed)
          const res = await query(
            `SELECT id, email, "passwordHash", role FROM "User" WHERE email = $1 LIMIT 1`,
            [emailStr]
          );

          if (!res || !res.rows || res.rows.length === 0) {
            console.log(`❌ Auth Debug: No user found with email: "${emailStr}"`);
            return null;
          }

          const user = res.rows[0];
          console.log(`✅ Auth Debug: Found user ID "${user.id}" (Role: ${user.role}). Verifying password...`);

          // Verify password
          const passwordsMatch = await bcrypt.compare(passStr, user.passwordHash);

          if (!passwordsMatch) {
            console.log(`❌ Auth Debug: Password mismatch for email: "${emailStr}"`);
            return null;
          }

          console.log(`🎉 Auth Debug: Password match successful for user ID: "${user.id}"`);

          // Return user payload mapped for NextAuth session/JWT
          return {
            id: user.id,
            email: user.email,
            role: user.role,
          };
        } catch (error) {
          console.error("🚨 Auth Debug: Database query error in authorize():", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role as Role;
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
});