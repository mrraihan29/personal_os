/**
 * Next.js Middleware
 * 
 * Handles authentication for protected routes.
 * 
 * Protected routes: /dashboard, /projects, /knowledge, /finance
 * Public routes: /login, /api/health, /
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Cookie name must match session.ts
const SESSION_COOKIE_NAME = 'session_token';

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/projects',
  '/knowledge',
  '/finance',
];

// Routes that are always public
const PUBLIC_ROUTES = [
  '/login',
  '/api/health',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for static files and API routes (except protected ones)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') // Static files like favicon.ico
  ) {
    return NextResponse.next();
  }

  // Check if this is a protected route
  const isProtectedRoute = PROTECTED_ROUTES.some(route => 
    pathname.startsWith(route)
  );

  // Check if this is a public route
  const isPublicRoute = PUBLIC_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  );

  // Get session token from cookies
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  // If accessing a protected route without a session, redirect to login
  if (isProtectedRoute && !sessionToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If accessing login page with a session, redirect to dashboard
  if (pathname === '/login' && sessionToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Configure which paths the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
