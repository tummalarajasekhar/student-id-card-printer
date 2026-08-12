import { auth } from "./auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isStaffRoute = nextUrl.pathname.startsWith("/staff");
  const isAuthRoute = nextUrl.pathname.startsWith("/auth");

  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/staff", nextUrl));
    }
    return null;
  }

  if (!isLoggedIn) return NextResponse.redirect(new URL("/auth/login", nextUrl));

  // Only Admin can access /admin (including Print Portal and User Creation)
  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/staff", nextUrl));
  }

  // Admin and Staff can both access /staff if needed, but primarily for STAFF
  if (isStaffRoute && role !== "STAFF" && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/unauthorized", nextUrl));
  }

  return null;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};