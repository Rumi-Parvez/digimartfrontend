import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { auth } from "@/lib/auth";

type AppRole = "buyer" | "seller" | "admin";

const AUTH_PAGES = ["/login", "/register", "/signin", "/signup"];

function getSafeRedirect(target: string | null, fallback: string): string {
  if (!target) return fallback;
  if (
    target.startsWith("/") &&
    !target.startsWith("//") &&
    target !== "/dashboard" &&
    !target.startsWith("/dashboard/")
  ) {
    return target;
  }
  return fallback;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const fullPath = `${pathname}${search}`;

  const isDashboard = pathname.startsWith("/dashboard");
  const isAuthPage = AUTH_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const isProtectedCommerce =
    pathname === "/cart" ||
    pathname.startsWith("/cart/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/") ||
    pathname === "/payment" ||
    pathname.startsWith("/payment/");
  const isChat = pathname === "/chat" || pathname.startsWith("/chat/");
  const isProductsPath = pathname.startsWith("/products");
  const isProtected = isDashboard || isProtectedCommerce || isChat;

  const sessionCookie = getSessionCookie(request);

  // Fast path: unauthenticated user hitting protected routes
  if (!sessionCookie) {
    if (isProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", fullPath);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Verify session against Better Auth + MongoDB for protected, auth, or product preview routes
  let sessionUser: {
    id: string;
    role?: string | null;
    blocked?: boolean | null;
  } | null = null;

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (session?.user) {
      sessionUser = session.user as {
        id: string;
        role?: string | null;
        blocked?: boolean | null;
      };
    }
  } catch {
    sessionUser = null;
  }

  // Invalid / expired session cookie
  if (!sessionUser) {
    if (isProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", fullPath);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  const role: AppRole =
    sessionUser.role === "admin" ||
    sessionUser.role === "seller" ||
    sessionUser.role === "buyer"
      ? sessionUser.role
      : "buyer";

  // Blocked users are denied dashboard/commerce/chat access
  if (sessionUser.blocked && isProtected) {
    const blockedUrl = new URL("/unauthorized", request.url);
    blockedUrl.searchParams.set("reason", "blocked");
    return NextResponse.redirect(blockedUrl);
  }

  // Redirect already-authenticated users away from login/register pages
  if (isAuthPage) {
    const redirectParam = request.nextUrl.searchParams.get("redirect");
    const destination = getSafeRedirect(redirectParam, "/");
    return NextResponse.redirect(new URL(destination, request.url));
  }

  // Role-based dashboard access control
  if (isDashboard) {
    if (pathname === "/dashboard" || pathname === "/dashboard/") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }

    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      const deniedUrl = new URL("/unauthorized", request.url);
      deniedUrl.searchParams.set("required", "admin");
      deniedUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(deniedUrl);
    }

    if (
      pathname.startsWith("/dashboard/seller") &&
      role !== "seller" &&
      role !== "admin"
    ) {
      const deniedUrl = new URL("/unauthorized", request.url);
      deniedUrl.searchParams.set("required", "seller");
      deniedUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(deniedUrl);
    }
  }

  // Forward verified identity context headers for downstream routes (including /products/:path*)
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-digimart-user-id", sessionUser.id);
  requestHeaders.set("x-digimart-role", role);

  if (isProductsPath) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/chat",
    "/products/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/payment/:path*",
    "/login",
    "/register",
    "/signin",
    "/signup",
  ],
};
