/**
 * Authentication Server Actions
 * 
 * Implements login, logout, and session management.
 * 
 * Security features:
 * - Rate limiting via failed_login_attempts
 * - Account lockout after 5 failed attempts
 * - Audit logging for all auth events
 * - Session tokens hashed before storage
 */

'use server';

import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';

import { hashPassword, verifyPassword } from '@/lib/security/password';
import {
  createSession,
  setSessionCookie,
  getCurrentSession,
  destroyCurrentSession,
  type SessionUser,
} from '@/lib/security/session';
import { logAuthEvent } from '@/lib/security/audit';
import { loginSchema, type LoginInput } from '@/lib/validation/auth';

// Types for action results
export type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// Brute force protection config
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;

/**
 * Get client IP and user agent from headers
 */
async function getClientContext() {
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for')?.split(',')[0] ?? 
             headersList.get('x-real-ip') ?? 
             'unknown';
  const userAgent = headersList.get('user-agent') ?? null;
  return { ip, userAgent };
}

/**
 * Login action
 * 
 * Implements secure login with:
 * 1. Input validation
 * 2. Account lockout check
 * 3. Password verification
 * 4. Session creation
 * 5. Audit logging
 */
export async function login(input: LoginInput): Promise<ActionResult<SessionUser>> {
  // Validate input
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { email, password } = parsed.data;
  const { ip, userAgent } = await getClientContext();

  // Find user by email
  const userResult = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  if (userResult.length === 0) {
    // Log failed attempt (user not found)
    await logAuthEvent('LOGIN_FAILED', null, {
      email,
      ip,
      userAgent,
      reason: 'User not found',
    });
    return { success: false, error: 'Invalid email or password' };
  }

  const user = userResult[0];

  // Check if account is locked
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const remainingMinutes = Math.ceil(
      (new Date(user.locked_until).getTime() - Date.now()) / 60000
    );
    await logAuthEvent('LOGIN_FAILED', user.id, {
      email,
      ip,
      userAgent,
      reason: 'Account locked',
    });
    return { 
      success: false, 
      error: `Account is locked. Try again in ${remainingMinutes} minutes.` 
    };
  }

  // Verify password
  const isValid = await verifyPassword(password, user.password_hash);

  if (!isValid) {
    // Increment failed attempts
    const newAttempts = (user.failed_login_attempts ?? 0) + 1;
    const shouldLock = newAttempts >= MAX_FAILED_ATTEMPTS;

    const lockUntil = shouldLock 
      ? new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000) 
      : null;

    await db
      .update(users)
      .set({
        failed_login_attempts: newAttempts,
        locked_until: lockUntil,
        updated_at: new Date(),
      })
      .where(eq(users.id, user.id));

    // Log failed attempt
    await logAuthEvent('LOGIN_FAILED', user.id, {
      email,
      ip,
      userAgent,
      reason: `Wrong password (attempt ${newAttempts}/${MAX_FAILED_ATTEMPTS})`,
    });

    if (shouldLock) {
      await logAuthEvent('ACCOUNT_LOCKED', user.id, {
        email,
        ip,
        userAgent,
        reason: 'Too many failed attempts',
      });
      return { 
        success: false, 
        error: `Too many failed attempts. Account locked for ${LOCKOUT_DURATION_MINUTES} minutes.` 
      };
    }

    return { success: false, error: 'Invalid email or password' };
  }

  // Reset failed attempts on successful login
  await db
    .update(users)
    .set({
      failed_login_attempts: 0,
      locked_until: null,
      updated_at: new Date(),
    })
    .where(eq(users.id, user.id));

  // Create session
  const token = await createSession(user.id, ip, userAgent);
  await setSessionCookie(token);

  // Log successful login
  await logAuthEvent('LOGIN', user.id, {
    email,
    ip,
    userAgent,
  });

  return {
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  };
}

/**
 * Logout action
 * 
 * Destroys current session and clears cookie.
 */
export async function logout(): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  const { ip, userAgent } = await getClientContext();

  if (session) {
    await logAuthEvent('LOGOUT', session.id, {
      email: session.email,
      ip,
      userAgent,
    });
  }

  await destroyCurrentSession();

  return { success: true, data: undefined };
}

/**
 * Get current session
 * 
 * Returns the current user if logged in, null otherwise.
 */
export async function getSession(): Promise<SessionUser | null> {
  return getCurrentSession();
}

/**
 * Create a new user (for initial setup / seeding)
 * 
 * This is primarily for development/testing. In production,
 * user creation would go through a proper registration flow.
 */
export async function createUser(
  email: string,
  password: string,
  name?: string
): Promise<ActionResult<{ id: string }>> {
  // Check if user already exists
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  if (existing.length > 0) {
    return { success: false, error: 'User already exists' };
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const result = await db
    .insert(users)
    .values({
      email: email.toLowerCase(),
      password_hash: passwordHash,
      name: name ?? null,
    })
    .returning({ id: users.id });

  return { success: true, data: { id: result[0].id } };
}
