import { pgTable, uuid, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";

// -----------------------------------------------------------------------------
// DASHBOARD WIDGETS
// -----------------------------------------------------------------------------
export const dashboardWidgets = pgTable("dashboard_widgets", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  widgetType: varchar("widget_type", { length: 50 }).notNull(), // tasks_today, financial_summary, etc
  positionX: integer("position_x").notNull(),
  positionY: integer("position_y").notNull(),
  width: integer("width").default(1),
  height: integer("height").default(1),
  config: jsonb("config"), // Widget-specific settings
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});
