import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow auth and newsletter API routes through without session cookie check
  if (
    pathname === "/api/studio/auth" ||
    pathname.startsWith("/api/newsletter/")
  ) {
    return NextResponse.next();
  }

  const session = request.cookies.get("sg_studio_session")?.value;
  const isAuthenticated = session === "authenticated";

  // Unauthenticated: rewrite to /login
  if (!isAuthenticated) {
    if (pathname === "/login") {
      return NextResponse.next();
    }
    const loginRewrite = request.nextUrl.clone();
    loginRewrite.pathname = "/login";
    return NextResponse.rewrite(loginRewrite);
  }

  // Authenticated visiting /login -> redirect to overview (/)
  if (pathname === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    return NextResponse.redirect(homeUrl, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
