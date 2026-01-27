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

const securityHeaders: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://www.googleapis.com; frame-ancestors 'none';",
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Initial Response
  let response = NextResponse.next();

  // 2. Route Protection Logic
  if (
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/static') &&
    !pathname.includes('.')
  ) {
    const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (isProtectedRoute && !sessionToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      response = NextResponse.redirect(loginUrl);
    } else if (pathname === '/login' && sessionToken) {
      response = NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // 3. Apply Security Headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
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
