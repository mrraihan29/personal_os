import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import * as schema from "../db/schema";
import { z } from "zod";

// -----------------------------------------------------------------------------
// USER & AUTH SCHEMAS
// -----------------------------------------------------------------------------
export const userSchema = createSelectSchema(schema.users);
export const insertUserSchema = createInsertSchema(schema.users, {
  email: z.string().email(),
  name: z.string().min(1).max(100),
});

export const sessionSchema = createSelectSchema(schema.sessions);
export const insertSessionSchema = createInsertSchema(schema.sessions);

export const auditLogSchema = createSelectSchema(schema.auditLogs);
export const insertAuditLogSchema = createInsertSchema(schema.auditLogs);

// -----------------------------------------------------------------------------
// PROJECT & TASK SCHEMAS
// -----------------------------------------------------------------------------
export const projectSchema = createSelectSchema(schema.projects);
export const insertProjectSchema = createInsertSchema(schema.projects, {
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const taskStatusSchema = createSelectSchema(schema.taskStatuses);
export const insertTaskStatusSchema = createInsertSchema(schema.taskStatuses, {
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const taskLabelSchema = createSelectSchema(schema.taskLabels);
export const insertTaskLabelSchema = createInsertSchema(schema.taskLabels, {
  name: z.string().min(1).max(30),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const taskSchema = createSelectSchema(schema.tasks);
export const insertTaskSchema = createInsertSchema(schema.tasks, {
  title: z.string().min(1).max(200),
  priority: z.number().int().min(0).max(4).optional(),
});

export const taskCommentSchema = createSelectSchema(schema.taskComments);
export const insertTaskCommentSchema = createInsertSchema(schema.taskComments, {
  content: z.string().min(1),
});

// -----------------------------------------------------------------------------
// KNOWLEDGE BASE SCHEMAS
// -----------------------------------------------------------------------------
export const kbPageSchema = createSelectSchema(schema.kbPages);
export const insertKbPageSchema = createInsertSchema(schema.kbPages, {
  title: z.string().min(1).max(200),
});

export const kbBlockSchema = createSelectSchema(schema.kbBlocks);
export const insertKbBlockSchema = createInsertSchema(schema.kbBlocks);

export const kbPageTagSchema = createSelectSchema(schema.kbPageTags);
export const insertKbPageTagSchema = createInsertSchema(schema.kbPageTags, {
  name: z.string().min(1).max(50),
});

// -----------------------------------------------------------------------------
// FINANCE SCHEMAS
// -----------------------------------------------------------------------------
export const finAccountSchema = createSelectSchema(schema.finAccounts);
export const insertFinAccountSchema = createInsertSchema(schema.finAccounts, {
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  type: z.enum(["cash", "bank", "e-wallet", "credit"]),
});

export const finCategorySchema = createSelectSchema(schema.finCategories);
export const insertFinCategorySchema = createInsertSchema(schema.finCategories, {
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  type: z.enum(["income", "expense"]),
});

export const finTransactionSchema = createSelectSchema(schema.finTransactions);
export const insertFinTransactionSchema = createInsertSchema(schema.finTransactions, {
  amountDisplay: z.number().int().positive(),
  type: z.enum(["income", "expense", "transfer"]),
});

export const finBudgetSchema = createSelectSchema(schema.finBudgets);
export const insertFinBudgetSchema = createInsertSchema(schema.finBudgets, {
  amount: z.number().int().positive(),
  period: z.enum(["monthly", "weekly", "yearly"]),
});

export const finRecurringSchema = createSelectSchema(schema.finRecurring);
export const insertFinRecurringSchema = createInsertSchema(schema.finRecurring, {
  amount: z.number().int().positive(),
  type: z.enum(["income", "expense"]),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
});

// -----------------------------------------------------------------------------
// DASHBOARD SCHEMAS
// -----------------------------------------------------------------------------
export const dashboardWidgetSchema = createSelectSchema(schema.dashboardWidgets);
export const insertDashboardWidgetSchema = createInsertSchema(schema.dashboardWidgets);
