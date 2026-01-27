/**
 * Finance Validation Schemas
 * 
 * Zod schemas for validating finance inputs.
 * Per Phase 4 Implementation Plan - Section 8.3
 */

import { z } from 'zod';

// ============================================
// ACCOUNT SCHEMAS
// ============================================

export const accountTypeEnum = z.enum(['cash', 'bank', 'e-wallet', 'credit']);
export type AccountType = z.infer<typeof accountTypeEnum>;

export const createAccountSchema = z.object({
  name: z.string()
    .min(1, 'Account name is required')
    .max(100, 'Account name must be at most 100 characters'),
  type: accountTypeEnum,
  initialBalance: z.number().default(0), // In currency units (will be converted to cents)
  currency: z.string().length(3).default('IDR'),
  icon: z.string().max(50).optional(),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const updateAccountSchema = z.object({
  name: z.string()
    .min(1)
    .max(100)
    .optional(),
  type: accountTypeEnum.optional(),
  icon: z.string().max(50).nullable().optional(),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable()
    .optional(),
  is_active: z.boolean().optional(),
});

export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;

// ============================================
// CATEGORY SCHEMAS
// ============================================

export const categoryTypeEnum = z.enum(['income', 'expense']);
export type CategoryType = z.infer<typeof categoryTypeEnum>;

export const createCategorySchema = z.object({
  name: z.string()
    .min(1, 'Category name is required')
    .max(100, 'Category name must be at most 100 characters'),
  type: categoryTypeEnum,
  icon: z.string().max(50).optional(),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional(),
  parentId: z.string().uuid().nullable().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  icon: z.string().max(50).nullable().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable().optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

// ============================================
// TRANSACTION SCHEMAS
// ============================================

export const transactionTypeEnum = z.enum(['income', 'expense', 'transfer']);
export type TransactionType = z.infer<typeof transactionTypeEnum>;

export const createTransactionSchema = z.object({
  accountId: z.string().uuid('Invalid account ID'),
  categoryId: z.string().uuid('Invalid category ID').optional().nullable(),
  type: transactionTypeEnum,
  amount: z.number().positive('Amount must be positive'), // In currency units
  description: z.string().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  transferToAccountId: z.string().uuid().optional().nullable(),
}).refine(
  (data) => {
    // If transfer, require transferToAccountId
    if (data.type === 'transfer' && !data.transferToAccountId) {
      return false;
    }
    return true;
  },
  { message: 'Transfer requires a destination account' }
);

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

export const updateTransactionSchema = z.object({
  categoryId: z.string().uuid().nullable().optional(),
  description: z.string().max(500).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;

export const transactionFiltersSchema = z.object({
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  type: transactionTypeEnum.optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.number().int().positive().max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type TransactionFilters = z.infer<typeof transactionFiltersSchema>;

// ============================================
// BUDGET SCHEMAS
// ============================================

export const budgetPeriodEnum = z.enum(['monthly', 'yearly']);
export type BudgetPeriod = z.infer<typeof budgetPeriodEnum>;

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid('Invalid category ID'),
  amount: z.number().positive('Budget amount must be positive'), // In currency units
  period: budgetPeriodEnum,
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD format'),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;

export const updateBudgetSchema = z.object({
  amount: z.number().positive().optional(),
  is_active: z.boolean().optional(),
});

export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;

// ============================================
// RECURRING SCHEMAS
// ============================================

export const frequencyEnum = z.enum(['daily', 'weekly', 'monthly', 'yearly']);
export type Frequency = z.infer<typeof frequencyEnum>;

export const createRecurringSchema = z.object({
  accountId: z.string().uuid('Invalid account ID'),
  categoryId: z.string().uuid().optional().nullable(),
  type: z.enum(['income', 'expense']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().max(500).optional(),
  frequency: frequencyEnum,
  nextDueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
});

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>;

export const updateRecurringSchema = z.object({
  amount: z.number().positive().optional(),
  description: z.string().max(500).nullable().optional(),
  is_active: z.boolean().optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export type UpdateRecurringInput = z.infer<typeof updateRecurringSchema>;
