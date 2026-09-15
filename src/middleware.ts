import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "lifeflow_default_development_secret_key_32bytes"
);

const PROTECTED_PREFIXES = ["/dashboard", "/api/user", "/api/situations", "/api/actions", "/api/documents", "/api/contacts", "/api/vehicles", "/api/home", "/api/finance", "/api/maintenance", "/api/notifications", "/api/activity", "/api/demo"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("lifeflow_session")?.value;

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (isProtected) {
    if (!token) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      await jwtVerify(token, SECRET_KEY);
      return NextResponse.next();
    } catch {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Session expired" }, { status: 401 });
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("lifeflow_session");
      return response;
    }
  }

  // Redirect authenticated users away from /login and /signup to /dashboard
  if (token && (pathname === "/login" || pathname === "/signup")) {
    try {
      await jwtVerify(token, SECRET_KEY);
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } catch {
      // Invalid token, allow login
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/signup",
    "/api/user/:path*",
    "/api/situations/:path*",
    "/api/actions/:path*",
    "/api/documents/:path*",
    "/api/contacts/:path*",
    "/api/vehicles/:path*",
    "/api/home/:path*",
    "/api/finance/:path*",
    "/api/maintenance/:path*",
    "/api/notifications/:path*",
    "/api/activity/:path*",
    "/api/demo/:path*",
  ],
};
