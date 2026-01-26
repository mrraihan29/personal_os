import { pgTable, uuid, varchar, text, integer, smallint, date, time, boolean, timestamp, foreignKey, primaryKey } from "drizzle-orm/pg-core";
import { users } from "./auth";

// -----------------------------------------------------------------------------
// PROJECTS
// -----------------------------------------------------------------------------
export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 7 }).notNull().default("#3B82F6"),
  icon: varchar("icon", { length: 50 }),
  sortOrder: integer("sort_order").default(0),
  isArchived: boolean("is_archived").default(false),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
  deletedAt: timestamp("deleted_at", { mode: "date", withTimezone: true }),
});

// -----------------------------------------------------------------------------
// TASK STATUSES
// -----------------------------------------------------------------------------
export const taskStatuses = pgTable("task_statuses", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(),
  color: varchar("color", { length: 7 }).notNull(),
  sortOrder: integer("sort_order").default(0),
  isDone: boolean("is_done").default(false),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// TASK LABELS
// -----------------------------------------------------------------------------
export const taskLabels = pgTable("task_labels", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 30 }).notNull(),
  color: varchar("color", { length: 7 }).notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// TASKS
// -----------------------------------------------------------------------------
export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  statusId: uuid("status_id").notNull().references(() => taskStatuses.id),
  parentTaskId: uuid("parent_task_id"), // Self-reference added in relations
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  priority: smallint("priority").default(0), // 0=none, 1=low, 2=med, 3=high, 4=urgent
  dueDate: date("due_date", { mode: "date" }),
  dueTime: time("due_time"),
  estimatedMinutes: integer("estimated_minutes"),
  actualMinutes: integer("actual_minutes"),
  sortOrder: integer("sort_order").default(0),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at", { mode: "date", withTimezone: true }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
  deletedAt: timestamp("deleted_at", { mode: "date", withTimezone: true }),
}, (table) => {
  return {
    parentReference: foreignKey({
      columns: [table.parentTaskId],
      foreignColumns: [table.id],
      name: "tasks_parent_task_id_fkey",
    }),
  };
});

// -----------------------------------------------------------------------------
// TASK LABEL ASSIGNMENTS (Junction)
// -----------------------------------------------------------------------------
export const taskLabelAssignments = pgTable("task_label_assignments", {
  taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  labelId: uuid("label_id").notNull().references(() => taskLabels.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.taskId, t.labelId] }),
}));

// -----------------------------------------------------------------------------
// TASK COMMENTS
// -----------------------------------------------------------------------------
export const taskComments = pgTable("task_comments", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});
