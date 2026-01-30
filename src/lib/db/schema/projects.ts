/**
 * Projects Schema
 * 
 * Database tables for project and task management (Kanban board).
 * Implements Phase 4 Implementation Plan - Section 3.2.2
 * 
 * Tables:
 * - projects: Project containers
 * - statuses: Kanban columns per project
 * - tasks: Individual tasks within projects
 * - subtasks: Checklist items within tasks
 * - labels: Color-coded tags per project
 * - taskLabels: Many-to-many junction for task-label assignments
 * - comments: User comments on tasks
 */

import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  date,
  primaryKey,
  index,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ============================================
// PROJECTS TABLE
// ============================================
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  color: varchar('color', { length: 7 }).default('#38DBFF'), // Neon Cyan
  icon: varchar('icon', { length: 50 }),
  sort_order: integer('sort_order').default(0),
  is_archived: boolean('is_archived').default(false),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('projects_user_id_idx').on(table.user_id),
}));

// ============================================
// STATUSES TABLE (Kanban Columns)
// ============================================
export const statuses = pgTable('statuses', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).default('#F3F4F6'), // Default gray
  sort_order: integer('sort_order').notNull(),
  is_done: boolean('is_done').default(false), // Marks completion column
}, (table) => ({
  projectIdx: index('statuses_project_id_idx').on(table.project_id),
}));

// ============================================
// TASKS TABLE
// ============================================
export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  status_id: uuid('status_id').references(() => statuses.id, { onDelete: 'restrict' }).notNull(),
  assignee_id: uuid('assignee_id').references(() => users.id, { onDelete: 'set null' }),
  parent_task_id: uuid('parent_task_id').references((): AnyPgColumn => tasks.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description'),
  priority: varchar('priority', { length: 20 }).default('none'), // none, low, medium, high, urgent
  due_date: date('due_date'),
  estimated_minutes: integer('estimated_minutes'),
  actual_minutes: integer('actual_minutes'),
  sort_order: integer('sort_order').notNull(),
  is_completed: boolean('is_completed').default(false),
  completed_at: timestamp('completed_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  projectIdx: index('tasks_project_id_idx').on(table.project_id),
  statusIdx: index('tasks_status_id_idx').on(table.status_id),
  dueDateIdx: index('tasks_due_date_idx').on(table.due_date),
}));

// ============================================
// SUBTASKS TABLE (Task Checklist Items)
// ============================================
export const subtasks = pgTable('subtasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  is_completed: boolean('is_completed').default(false),
  sort_order: integer('sort_order').notNull(),
}, (table) => ({
  taskIdx: index('subtasks_task_id_idx').on(table.task_id),
}));

// ============================================
// LABELS TABLE (Per-Project Tags)
// ============================================
export const labels = pgTable('labels', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).notNull(),
}, (table) => ({
  projectIdx: index('labels_project_id_idx').on(table.project_id),
}));

// ============================================
// TASK_LABELS JUNCTION TABLE
// ============================================
export const taskLabels = pgTable('task_labels', {
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  label_id: uuid('label_id').references(() => labels.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.task_id, table.label_id] }),
}));

// ============================================
// COMMENTS TABLE
// ============================================
export const comments = pgTable('comments', {
  id: uuid('id').defaultRandom().primaryKey(),
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text('content').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  taskIdx: index('comments_task_id_idx').on(table.task_id),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Status = typeof statuses.$inferSelect;
export type NewStatus = typeof statuses.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

export type Subtask = typeof subtasks.$inferSelect;
export type NewSubtask = typeof subtasks.$inferInsert;

export type Label = typeof labels.$inferSelect;
export type NewLabel = typeof labels.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
