import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/login(.*)',
  '/signup(.*)',
  '/merchant-login(.*)',
  '/merchant/(.*)',
  '/merchant/login(.*)',
  '/merchant/signup(.*)',
  '/shop(.*)',
  '/product(.*)',
  '/success(.*)',
  '/api/webhooks/clerk(.*)',
  '/api/test(.*)',
  '/api/products(.*)',
  '/api/tracking/activity',
]);

export default clerkMiddleware((auth, req) => {
  // Protect routes that are not public
  if (!isPublicRoute(req)) {
    auth().protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in public folder
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
