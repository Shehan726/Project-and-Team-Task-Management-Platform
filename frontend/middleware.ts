import { NextRequest, NextResponse } from "next/server";

// Route groups don't appear in the URL, so we match on the actual paths.
const AUTH_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];
const APP_PATHS = ["/dashboard", "/profile", "/users", "/projects"];

/**
 * Lightweight edge check based on the presence of the httpOnly access_token cookie.
 * Full role-based authorization (admin-only pages, project ownership, etc.) is enforced
 * client-side in AppShell/RequireRole and — most importantly — server-side by the API itself,
 * which returns 401/403 regardless of what the frontend allows to render.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasToken = req.cookies.has("access_token");

  const isAuthPath = AUTH_PATHS.some((p) => pathname.startsWith(p));
  const isAppPath = APP_PATHS.some((p) => pathname.startsWith(p));

  if (isAppPath && !hasToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthPath && hasToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/dashboard/:path*",
    "/profile/:path*",
    "/users/:path*",
    "/projects/:path*",
  ],
};
