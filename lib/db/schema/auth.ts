import { pgTable, uuid, varchar, text, integer, timestamp, boolean, jsonb, inet } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// -----------------------------------------------------------------------------
// USERS
// -----------------------------------------------------------------------------
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  avatarUrl: text("avatar_url"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockedUntil: timestamp("locked_until", { mode: "date", withTimezone: true }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// SESSIONS
// -----------------------------------------------------------------------------
export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date", withTimezone: true }).notNull(),
  ipAddress: inet("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// AUDIT LOGS
// -----------------------------------------------------------------------------
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").references(() => users.id), // Nullable for system actions
  action: varchar("action", { length: 50 }).notNull(), // LOGIN, LOGOUT, CREATE, etc
  resourceType: varchar("resource_type", { length: 50 }).notNull(),
  resourceId: uuid("resource_id"),
  ipAddress: inet("ip_address"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
});
