/**
 * Finance Schema
 * 
 * Database tables for financial tracking with encrypted amounts.
 * Per Phase 4 Implementation Plan - Section 3.2.4
 */

import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  bigint,
  date,
  timestamp,
  index,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ============================================
// FIN_ACCOUNTS TABLE
// ============================================
export const finAccounts = pgTable('fin_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 30 }).notNull(), // cash, bank, e-wallet, credit
  initial_balance: bigint('initial_balance', { mode: 'number' }).default(0), // In cents
  current_balance: bigint('current_balance', { mode: 'number' }).default(0), // Computed from transactions
  currency: varchar('currency', { length: 3 }).default('IDR'),
  icon: varchar('icon', { length: 50 }),
  color: varchar('color', { length: 7 }),
  is_active: boolean('is_active').default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('fin_accounts_user_id_idx').on(table.user_id),
}));

// ============================================
// FIN_CATEGORIES TABLE (Nested)
// ============================================
export const finCategories = pgTable('fin_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 10 }).notNull(), // income, expense
  icon: varchar('icon', { length: 50 }),
  color: varchar('color', { length: 7 }),
  parent_id: uuid('parent_id').references((): AnyPgColumn => finCategories.id, { onDelete: 'set null' }),
}, (table) => ({
  userIdx: index('fin_categories_user_id_idx').on(table.user_id),
}));

// ============================================
// FIN_TRANSACTIONS TABLE
// ============================================
export const finTransactions = pgTable('fin_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  account_id: uuid('account_id').references(() => finAccounts.id, { onDelete: 'restrict' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 10 }).notNull(), // income, expense, transfer
  amount_encrypted: text('amount_encrypted'), // AES-256-GCM encrypted (base64)
  amount_display: bigint('amount_display', { mode: 'number' }).notNull(), // Plain for calculations (in cents)
  description: varchar('description', { length: 500 }),
  date: date('date').notNull(),
  transfer_to_account_id: uuid('transfer_to_account_id').references(() => finAccounts.id, { onDelete: 'set null' }),
  recurring_id: uuid('recurring_id'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  accountIdx: index('fin_transactions_account_id_idx').on(table.account_id),
  dateIdx: index('fin_transactions_date_idx').on(table.date),
  userIdx: index('fin_transactions_user_id_idx').on(table.user_id),
}));

// ============================================
// FIN_BUDGETS TABLE
// ============================================
export const finBudgets = pgTable('fin_budgets', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'cascade' }).notNull(),
  amount: bigint('amount', { mode: 'number' }).notNull(), // Budget limit in cents
  period: varchar('period', { length: 20 }).notNull(), // monthly, yearly
  start_date: date('start_date').notNull(),
  is_active: boolean('is_active').default(true),
}, (table) => ({
  userIdx: index('fin_budgets_user_id_idx').on(table.user_id),
}));

// ============================================
// FIN_RECURRING TABLE
// ============================================
export const finRecurring = pgTable('fin_recurring', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  account_id: uuid('account_id').references(() => finAccounts.id, { onDelete: 'cascade' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 10 }).notNull(), // income, expense
  amount: bigint('amount', { mode: 'number' }).notNull(), // In cents
  description: varchar('description', { length: 500 }),
  frequency: varchar('frequency', { length: 20 }).notNull(), // daily, weekly, monthly, yearly
  next_due_date: date('next_due_date').notNull(),
  end_date: date('end_date'),
  is_active: boolean('is_active').default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('fin_recurring_user_id_idx').on(table.user_id),
  dueDateIdx: index('fin_recurring_next_due_date_idx').on(table.next_due_date),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type FinAccount = typeof finAccounts.$inferSelect;
export type NewFinAccount = typeof finAccounts.$inferInsert;

export type FinCategory = typeof finCategories.$inferSelect;
export type NewFinCategory = typeof finCategories.$inferInsert;

export type FinTransaction = typeof finTransactions.$inferSelect;
export type NewFinTransaction = typeof finTransactions.$inferInsert;

export type FinBudget = typeof finBudgets.$inferSelect;
export type NewFinBudget = typeof finBudgets.$inferInsert;

export type FinRecurring = typeof finRecurring.$inferSelect;
export type NewFinRecurring = typeof finRecurring.$inferInsert;
