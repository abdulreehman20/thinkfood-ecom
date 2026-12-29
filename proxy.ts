import { getSessionCookie } from "better-auth/cookies";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Edge-friendly gate for /admin/**, /users, and /history.
 * Cookie presence only — role and session are re-checked in layouts.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const gated =
    pathname.startsWith("/admin") ||
    pathname === "/users" ||
    pathname.startsWith("/users/") ||
    pathname === "/history" ||
    pathname.startsWith("/history/");

  if (gated) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) {
      const login = new URL("/", request.url);
      login.searchParams.set("auth", "login");
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/users",
    "/users/:path*",
    "/history",
    "/history/:path*",
  ],
};
