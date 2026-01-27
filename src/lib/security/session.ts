/**
 * Session Management Service
 * 
 * Handles session token generation, validation, and lifecycle.
 * Implements secure session management with:
 * - Cryptographically random 32-byte tokens
 * - SHA-256 hashing of tokens before storage (prevents token leak if DB is compromised)
 * - HTTP-only, Secure, SameSite cookies
 */

import { randomBytes, createHash } from 'crypto';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { sessions, users } from '@/lib/db/schema';
import { eq, and, gt } from 'drizzle-orm';

// Session configuration
const SESSION_COOKIE_NAME = 'session_token';
const SESSION_EXPIRY_DAYS = 7;

// Type for user session data (returned on validation)
export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
}

/**
 * Generate a cryptographically secure session token
 * 
 * @returns 64-character hex string (32 bytes)
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Hash a session token using SHA-256
 * 
 * Tokens are hashed before storage so a database breach doesn't expose valid tokens.
 * 
 * @param token - Plain session token
 * @returns SHA-256 hash of the token
 */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Create a new session for a user
 * 
 * @param userId - User ID to create session for
 * @param ip - Client IP address (for audit)
 * @param userAgent - Client user agent string
 * @returns The plain session token (to be sent to client as cookie)
 */
export async function createSession(
  userId: string,
  ip: string | null,
  userAgent: string | null
): Promise<string> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_EXPIRY_DAYS);

  await db.insert(sessions).values({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt,
    ip_address: ip?.substring(0, 45) ?? null, // Truncate to fit column
    user_agent: userAgent,
  });

  return token;
}

/**
 * Set the session cookie
 * 
 * @param token - Plain session token
 */
export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_EXPIRY_DAYS * 24 * 60 * 60, // 7 days in seconds
  });
}

/**
 * Get the session token from cookies
 * 
 * @returns Session token or null if not present
 */
export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

/**
 * Validate a session and return the associated user
 * 
 * @param token - Session token to validate
 * @returns User data if valid, null otherwise
 */
export async function validateSession(token: string): Promise<SessionUser | null> {
  if (!token) return null;

  const tokenHash = hashSessionToken(token);

  const result = await db
    .select({
      userId: users.id,
      email: users.email,
      name: users.name,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.user_id, users.id))
    .where(
      and(
        eq(sessions.token_hash, tokenHash),
        gt(sessions.expires_at, new Date())
      )
    )
    .limit(1);

  if (result.length === 0) return null;

  return {
    id: result[0].userId,
    email: result[0].email,
    name: result[0].name,
  };
}

/**
 * Get the current session from cookies
 * 
 * @returns User data if logged in, null otherwise
 */
export async function getCurrentSession(): Promise<SessionUser | null> {
  const token = await getSessionToken();
  if (!token) return null;
  return validateSession(token);
}

/**
 * Destroy a session by token
 * 
 * @param token - Session token to destroy
 */
export async function destroySession(token: string): Promise<void> {
  if (!token) return;

  const tokenHash = hashSessionToken(token);
  
  await db
    .delete(sessions)
    .where(eq(sessions.token_hash, tokenHash));
}

/**
 * Clear the session cookie
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0, // Expire immediately
  });
}

/**
 * Destroy session and clear cookie (complete logout)
 */
export async function destroyCurrentSession(): Promise<void> {
  const token = await getSessionToken();
  if (token) {
    await destroySession(token);
  }
  await clearSessionCookie();
}
