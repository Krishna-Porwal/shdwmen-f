import { clerkMiddleware } from "@clerk/nextjs/server";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const protectedRoutePatterns = [
  /^\/orders(?:\/|$)/,
  /^\/checkout(?:\/|$)/,
  /^\/wishlist(?:\/|$)/,
  /^\/profile(?:\/|$)/,
  /^\/merchant(?:\/|$)/,
  /^\/api\/(?:orders|cart|wishlist|users|merchant|tracking|reviews|payments|notifications|admin)(?:\/|$)/,
];

function isProtectedRoute(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  return protectedRoutePatterns.some((pattern) => pattern.test(pathname));
}

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};