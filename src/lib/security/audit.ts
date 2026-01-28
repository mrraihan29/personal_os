/**
 * Audit Logging Service
 * 
 * Provides complete audit trail for security-sensitive events.
 * Logs are immutable (INSERT only) and include context.
 */

import { db } from '@/lib/db';
import { auditLogs } from '@/lib/db/schema';

// Audit action types
export type AuditAction =
  | 'LOGIN'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'SESSION_EXPIRED'
  | 'PASSWORD_CHANGE'
  | 'ACCOUNT_LOCKED'
  | 'ACCOUNT_UNLOCKED'
  | 'REGISTER'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE';

// Entity types for CRUD auditing
export type AuditEntityType =
  | 'user'
  | 'project'
  | 'task'
  | 'page'
  | 'transaction'
  | 'account'
  | 'category'
  | 'budget';

export interface AuditLogParams {
  userId: string | null;
  action: AuditAction;
  entityType?: AuditEntityType;
  entityId?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * Log an audit event
 * 
 * This function is fire-and-forget in most cases to avoid blocking
 * the main operation. Errors are logged but not thrown.
 * 
 * @param params - Audit log parameters
 */
export async function logAudit(params: AuditLogParams): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      user_id: params.userId,
      action: params.action,
      entity_type: params.entityType ?? null,
      entity_id: params.entityId ?? null,
      old_values: params.oldValues ?? null,
      new_values: params.newValues ?? null,
      ip_address: params.ip?.substring(0, 45) ?? null,
      user_agent: params.userAgent ?? null,
    });
  } catch (error) {
    // Log error but don't throw - audit should never break main flow
    console.error('[AUDIT] Failed to log event:', error);
  }
}

/**
 * Helper to log authentication events
 */
export async function logAuthEvent(
  action: 'LOGIN' | 'LOGIN_FAILED' | 'LOGOUT' | 'ACCOUNT_LOCKED' | 'ACCOUNT_UNLOCKED' | 'REGISTER',
  userId: string | null,
  context: {
    email?: string;
    ip?: string | null;
    userAgent?: string | null;
    reason?: string;
  }
): Promise<void> {
  await logAudit({
    userId,
    action,
    entityType: 'user',
    entityId: userId ?? undefined,
    newValues: context.email ? { email: context.email, reason: context.reason } : { reason: context.reason },
    ip: context.ip,
    userAgent: context.userAgent,
  });
}

/**
 * Helper to log CRUD operations
 */
export async function logCrudEvent(
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  userId: string,
  entityType: AuditEntityType,
  entityId: string,
  data: {
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ip?: string | null;
  }
): Promise<void> {
  await logAudit({
    userId,
    action,
    entityType,
    entityId,
    oldValues: data.oldValues,
    newValues: data.newValues,
    ip: data.ip,
  });
}
