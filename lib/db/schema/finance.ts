import { pgTable, uuid, varchar, text, bigint, boolean, timestamp, date, customType, integer, foreignKey } from "drizzle-orm/pg-core";
import { users } from "./auth";

// Custom BYTEA type for encrypted amounts
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

// -----------------------------------------------------------------------------
// FIN ACCOUNTS
// -----------------------------------------------------------------------------
export const finAccounts = pgTable("fin_accounts", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // cash, bank, e-wallet, credit
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 7 }).notNull(),
  initialBalance: bigint("initial_balance", { mode: "number" }).default(0), // stored in cents
  currentBalance: bigint("current_balance", { mode: "number" }).default(0), // stored in cents
  isArchived: boolean("is_archived").default(false),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// FIN CATEGORIES
// -----------------------------------------------------------------------------
export const finCategories = pgTable("fin_categories", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentCategoryId: uuid("parent_category_id"),
  name: varchar("name", { length: 50 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(), // income, expense
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 7 }).notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
}, (table) => ({
  parentReference: foreignKey({
    columns: [table.parentCategoryId],
    foreignColumns: [table.id],
    name: "fin_categories_parent_id_fkey",
  }),
}));

// -----------------------------------------------------------------------------
// FIN RECURRING
// -----------------------------------------------------------------------------
export const finRecurring = pgTable("fin_recurring", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: uuid("account_id").notNull().references(() => finAccounts.id),
  categoryId: uuid("category_id").notNull().references(() => finCategories.id),
  type: varchar("type", { length: 10 }).notNull(), // income, expense
  amount: bigint("amount", { mode: "number" }).notNull(), // cents
  description: varchar("description", { length: 255 }),
  frequency: varchar("frequency", { length: 20 }).notNull(), // daily, weekly, etc
  nextDueDate: date("next_due_date", { mode: "date" }).notNull(),
  endDate: date("end_date", { mode: "date" }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// FIN TRANSACTIONS
// -----------------------------------------------------------------------------
export const finTransactions = pgTable("fin_transactions", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: uuid("account_id").notNull().references(() => finAccounts.id),
  categoryId: uuid("category_id").notNull().references(() => finCategories.id),
  type: varchar("type", { length: 10 }).notNull(), // income, expense, transfer
  amount: bytea("amount").notNull(), // Encrypted
  amountDisplay: bigint("amount_display", { mode: "number" }).notNull(), // Unencrypted for queries
  date: date("date", { mode: "date" }).notNull(),
  description: varchar("description", { length: 255 }),
  transferToAccountId: uuid("transfer_to_account_id").references(() => finAccounts.id),
  recurringId: uuid("recurring_id").references(() => finRecurring.id),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
  deletedAt: timestamp("deleted_at", { mode: "date", withTimezone: true }),
});

// -----------------------------------------------------------------------------
// FIN BUDGETS
// -----------------------------------------------------------------------------
export const finBudgets = pgTable("fin_budgets", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").notNull().references(() => finCategories.id, { onDelete: "cascade" }),
  amount: bigint("amount", { mode: "number" }).notNull(), // cents
  period: varchar("period", { length: 20 }).notNull(), // monthly, weekly, yearly
  startDate: date("start_date", { mode: "date" }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
});
