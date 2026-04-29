import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { authSecret } from "@/lib/auth-constants";
import { getDefaultRouteForRole } from "@/lib/permissions";

const protectedPrefixes = ["/submit", "/account", "/review", "/editor", "/admin"];

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const needsProtection = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (!needsProtection) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: authSecret,
  });

  if (!token?.id) {
    return redirectToLogin(request);
  }

  if (token.bannedAt) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/review") && !["REVIEWER", "EDITOR", "ADMIN"].includes(token.role)) {
    return NextResponse.redirect(new URL(getDefaultRouteForRole(token.role), request.url));
  }

  if (pathname.startsWith("/editor") && !["EDITOR", "ADMIN"].includes(token.role)) {
    return NextResponse.redirect(new URL(getDefaultRouteForRole(token.role), request.url));
  }

  if (pathname.startsWith("/admin") && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL(getDefaultRouteForRole(token.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/submit/:path*", "/account/:path*", "/review/:path*", "/editor/:path*", "/admin/:path*"],
};
