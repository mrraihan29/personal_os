/**
 * Auth Schema
 * 
 * Database tables for authentication and authorization:
 * - users: User accounts
 * - sessions: Active login sessions
 * - auditLogs: Security audit trail
 * 
 * @module lib/db/schema/auth
 * @see Phase 4 Implementation Plan - Section 3.2.1
 * @see Phase 2 ERD - Auth entities
 */

import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  integer, 
  timestamp, 
  jsonb,
  index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// =============================================================================
// USERS TABLE
// =============================================================================
/**
 * Users table - stores user account information
 * 
 * Security features:
 * - password_hash: Argon2id hashed password (never store plain text)
 * - failed_login_attempts: Counter for brute force protection
 * - locked_until: Account lockout timestamp
 */
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  // Identity
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 100 }),
  avatar_url: text('avatar_url'),
  
  // Authentication
  password_hash: text('password_hash').notNull(),
  
  // Security - Brute force protection
  failed_login_attempts: integer('failed_login_attempts').default(0).notNull(),
  locked_until: timestamp('locked_until', { withTimezone: true }),
  
  // Timestamps
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  // Index for email lookups during login
  index('users_email_idx').on(table.email),
])

// =============================================================================
// SESSIONS TABLE
// =============================================================================
/**
 * Sessions table - stores active login sessions
 * 
 * Design decisions:
 * - token_hash: We store hash of token, not the token itself (security)
 * - ip_address/user_agent: For audit and suspicious activity detection
 * - expires_at: Sessions have finite lifetime (default 7 days)
 */
export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  // Foreign key to users
  user_id: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  
  // Token (hashed for security - never store raw tokens)
  token_hash: text('token_hash').notNull().unique(),
  
  // Session metadata
  expires_at: timestamp('expires_at', { withTimezone: true }).notNull(),
  ip_address: varchar('ip_address', { length: 45 }), // IPv6 length
  user_agent: text('user_agent'),
  
  // Timestamps
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  // Index for token lookups during validation
  index('sessions_token_hash_idx').on(table.token_hash),
  // Index for user's sessions
  index('sessions_user_id_idx').on(table.user_id),
  // Index for expired session cleanup
  index('sessions_expires_at_idx').on(table.expires_at),
])

// =============================================================================
// AUDIT LOGS TABLE
// =============================================================================
/**
 * Audit logs table - records security-relevant events
 * 
 * Actions logged:
 * - LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT
 * - PASSWORD_CHANGE, PASSWORD_RESET
 * - ACCOUNT_LOCKED, ACCOUNT_UNLOCKED
 * - Entity CRUD operations (optional)
 */
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  
  // Who performed the action (nullable for failed logins)
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  
  // What action was performed
  action: varchar('action', { length: 50 }).notNull(),
  
  // Optional: Which entity was affected
  entity_type: varchar('entity_type', { length: 50 }),
  entity_id: uuid('entity_id'),
  
  // Data snapshots for auditing changes
  old_values: jsonb('old_values'),
  new_values: jsonb('new_values'),
  
  // Request metadata
  ip_address: varchar('ip_address', { length: 45 }),
  user_agent: text('user_agent'),
  
  // Timestamp (only created_at - logs are immutable)
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  // Index for filtering by user
  index('audit_logs_user_id_idx').on(table.user_id),
  // Index for filtering by action
  index('audit_logs_action_idx').on(table.action),
  // Index for time-based queries
  index('audit_logs_created_at_idx').on(table.created_at),
])

// =============================================================================
// RELATIONS
// =============================================================================

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  auditLogs: many(auditLogs),
}))

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.user_id],
    references: [users.id],
  }),
}))

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.user_id],
    references: [users.id],
  }),
}))

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert

export type AuditLog = typeof auditLogs.$inferSelect
export type NewAuditLog = typeof auditLogs.$inferInsert

// Audit action types for type safety
export type AuditAction = 
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'PASSWORD_CHANGE'
  | 'ACCOUNT_LOCKED'
  | 'ACCOUNT_UNLOCKED'
  | 'SESSION_CREATED'
  | 'SESSION_DESTROYED'
