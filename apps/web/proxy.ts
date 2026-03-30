import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, WORKSPACE_COOKIE_NAME } from "./src/lib/auth/constants";

const protectedPrefix = "/app";
const authPages = new Set(["/login", "/signup", "/forgot-password"]);

export function proxy(request: NextRequest) {
  const session = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const workspaceSlug = request.cookies.get(WORKSPACE_COOKIE_NAME)?.value ?? "acorn-commerce";
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(protectedPrefix) && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (authPages.has(pathname) && session) {
    return NextResponse.redirect(new URL(`/app/${workspaceSlug}/dashboard`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/login", "/signup", "/forgot-password"],
};
