/**
 * Security Module Exports
 * 
 * Centralizes all security-related functionality.
 */

// Password hashing
export { hashPassword, verifyPassword } from './password';

// Session management
export {
  generateSessionToken,
  hashSessionToken,
  createSession,
  setSessionCookie,
  getSessionToken,
  validateSession,
  getCurrentSession,
  destroySession,
  clearSessionCookie,
  destroyCurrentSession,
  type SessionUser,
} from './session';

// Audit logging
export {
  logAudit,
  logAuthEvent,
  logCrudEvent,
  type AuditAction,
  type AuditEntityType,
  type AuditLogParams,
} from './audit';
