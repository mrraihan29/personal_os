/**
 * Finance Server Actions
 * 
 * CRUD operations for accounts, categories, transactions, budgets, and recurring.
 * Per Phase 4 Implementation Plan - Section 8.2
 */

'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { 
  finAccounts, 
  finCategories, 
  finTransactions,
  finBudgets,
  finRecurring,
  type FinAccount,
  type FinCategory,
  type FinTransaction,
  type FinBudget,
  type FinRecurring,
} from '@/lib/db/schema';
import { eq, and, gte, lte, asc, desc, sql } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';
import { encryptAmount } from '@/lib/security/encryption';
import {
  createAccountSchema,
  updateAccountSchema,
  createCategorySchema,
  updateCategorySchema,
  createTransactionSchema,
  updateTransactionSchema,
  createBudgetSchema,
  updateBudgetSchema,
  createRecurringSchema,
  updateRecurringSchema,
  type CreateAccountInput,
  type UpdateAccountInput,
  type CreateCategoryInput,
  type UpdateCategoryInput,
  type CreateTransactionInput,
  type UpdateTransactionInput,
  type CreateBudgetInput,
  type UpdateBudgetInput,
  type CreateRecurringInput,
  type UpdateRecurringInput,
} from '@/lib/validation/finance';

// Action result type
export type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Convert currency amount to cents
 */
function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert cents to currency amount
 */
function fromCents(cents: number): number {
  return cents / 100;
}

// ============================================
// ACCOUNTS CRUD
// ============================================

/**
 * Create a new account
 */
export async function createAccount(input: CreateAccountInput): Promise<ActionResult<FinAccount>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const initialBalanceCents = toCents(parsed.data.initialBalance ?? 0);

    const [account] = await db
      .insert(finAccounts)
      .values({
        user_id: session.id,
        name: parsed.data.name,
        type: parsed.data.type,
        initial_balance: initialBalanceCents,
        current_balance: initialBalanceCents, // Start with initial balance
        currency: parsed.data.currency,
        icon: parsed.data.icon ?? null,
        color: parsed.data.color ?? null,
      })
      .returning();

    revalidatePath('/finance');
    return { success: true, data: account };
  } catch (error) {
    console.error('[createAccount] Error:', error);
    return { success: false, error: 'Failed to create account' };
  }
}

/**
 * Update an existing account
 */
export async function updateAccount(
  accountId: string, 
  input: UpdateAccountInput
): Promise<ActionResult<FinAccount>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finAccounts.user_id })
      .from(finAccounts)
      .where(eq(finAccounts.id, accountId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Account not found' };
    }

    const [updated] = await db
      .update(finAccounts)
      .set({
        ...parsed.data,
        updated_at: new Date(),
      })
      .where(eq(finAccounts.id, accountId))
      .returning();

    revalidatePath('/finance');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateAccount] Error:', error);
    return { success: false, error: 'Failed to update account' };
  }
}

/**
 * Delete an account (if no transactions)
 */
export async function deleteAccount(accountId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finAccounts.user_id })
      .from(finAccounts)
      .where(eq(finAccounts.id, accountId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Account not found' };
    }

    // Check for transactions
    const txns = await db
      .select({ id: finTransactions.id })
      .from(finTransactions)
      .where(eq(finTransactions.account_id, accountId))
      .limit(1);

    if (txns.length > 0) {
      return { success: false, error: 'Cannot delete account with transactions' };
    }

    await db.delete(finAccounts).where(eq(finAccounts.id, accountId));

    revalidatePath('/finance');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteAccount] Error:', error);
    return { success: false, error: 'Failed to delete account' };
  }
}

// ============================================
// CATEGORIES CRUD
// ============================================

/**
 * Create a new category
 */
export async function createCategory(input: CreateCategoryInput): Promise<ActionResult<FinCategory>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const [category] = await db
      .insert(finCategories)
      .values({
        user_id: session.id,
        name: parsed.data.name,
        type: parsed.data.type,
        icon: parsed.data.icon ?? null,
        color: parsed.data.color ?? null,
        parent_id: parsed.data.parentId ?? null,
      })
      .returning();

    revalidatePath('/finance');
    return { success: true, data: category };
  } catch (error) {
    console.error('[createCategory] Error:', error);
    return { success: false, error: 'Failed to create category' };
  }
}

/**
 * Update a category
 */
export async function updateCategory(
  categoryId: string, 
  input: UpdateCategoryInput
): Promise<ActionResult<FinCategory>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finCategories.user_id })
      .from(finCategories)
      .where(eq(finCategories.id, categoryId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Category not found' };
    }

    const [updated] = await db
      .update(finCategories)
      .set(parsed.data)
      .where(eq(finCategories.id, categoryId))
      .returning();

    revalidatePath('/finance');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateCategory] Error:', error);
    return { success: false, error: 'Failed to update category' };
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(categoryId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finCategories.user_id })
      .from(finCategories)
      .where(eq(finCategories.id, categoryId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Category not found' };
    }

    await db.delete(finCategories).where(eq(finCategories.id, categoryId));

    revalidatePath('/finance');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteCategory] Error:', error);
    return { success: false, error: 'Failed to delete category' };
  }
}

// ============================================
// TRANSACTIONS (Per Sequence Diagram 6)
// ============================================

/**
 * Create a transaction with encryption and balance update
 */
export async function createTransaction(input: CreateTransactionInput): Promise<ActionResult<FinTransaction>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createTransactionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify account ownership
    const account = await db
      .select({ user_id: finAccounts.user_id, current_balance: finAccounts.current_balance })
      .from(finAccounts)
      .where(eq(finAccounts.id, parsed.data.accountId))
      .limit(1);

    if (account.length === 0 || account[0].user_id !== session.id) {
      return { success: false, error: 'Account not found' };
    }

    // Convert amount to cents
    const amountCents = toCents(parsed.data.amount);

    // Encrypt amount (optional security feature)
    let encryptedAmount: string | null = null;
    try {
      encryptedAmount = encryptAmount(amountCents);
    } catch {
      // Encryption not configured - continue without it
    }

    // Calculate new balance
    let newBalance = account[0].current_balance ?? 0;
    if (parsed.data.type === 'income') {
      newBalance += amountCents;
    } else if (parsed.data.type === 'expense') {
      newBalance -= amountCents;
    } else if (parsed.data.type === 'transfer') {
      newBalance -= amountCents; // Outgoing from source account
    }

    // Transaction: Insert transaction and update balance
    const [transaction] = await db.transaction(async (tx) => {
      // Insert transaction
      const [txn] = await tx
        .insert(finTransactions)
        .values({
          user_id: session.id,
          account_id: parsed.data.accountId,
          category_id: parsed.data.categoryId ?? null,
          type: parsed.data.type,
          amount_encrypted: encryptedAmount,
          amount_display: amountCents,
          description: parsed.data.description ?? null,
          date: parsed.data.date,
          transfer_to_account_id: parsed.data.transferToAccountId ?? null,
        })
        .returning();

      // Update account balance
      await tx
        .update(finAccounts)
        .set({ 
          current_balance: newBalance,
          updated_at: new Date(),
        })
        .where(eq(finAccounts.id, parsed.data.accountId));

      // If transfer, also credit the destination account
      if (parsed.data.type === 'transfer' && parsed.data.transferToAccountId) {
        await tx
          .update(finAccounts)
          .set({ 
            current_balance: sql`${finAccounts.current_balance} + ${amountCents}`,
            updated_at: new Date(),
          })
          .where(eq(finAccounts.id, parsed.data.transferToAccountId));
      }

      return [txn];
    });

    revalidatePath('/finance');
    return { success: true, data: transaction };
  } catch (error) {
    console.error('[createTransaction] Error:', error);
    return { success: false, error: 'Failed to create transaction' };
  }
}

/**
 * Update a transaction
 */
export async function updateTransaction(
  transactionId: string, 
  input: UpdateTransactionInput
): Promise<ActionResult<FinTransaction>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateTransactionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finTransactions.user_id })
      .from(finTransactions)
      .where(eq(finTransactions.id, transactionId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Transaction not found' };
    }

    const [updated] = await db
      .update(finTransactions)
      .set({
        ...parsed.data,
        updated_at: new Date(),
      })
      .where(eq(finTransactions.id, transactionId))
      .returning();

    revalidatePath('/finance');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateTransaction] Error:', error);
    return { success: false, error: 'Failed to update transaction' };
  }
}

/**
 * Delete a transaction and recalculate balance
 */
export async function deleteTransaction(transactionId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Get transaction details
    const txn = await db
      .select()
      .from(finTransactions)
      .where(eq(finTransactions.id, transactionId))
      .limit(1);

    if (txn.length === 0 || txn[0].user_id !== session.id) {
      return { success: false, error: 'Transaction not found' };
    }

    const transaction = txn[0];

    // Delete and recalculate balance
    await db.transaction(async (tx) => {
      // Delete transaction
      await tx.delete(finTransactions).where(eq(finTransactions.id, transactionId));

      // Reverse balance change
      let balanceChange = 0;
      if (transaction.type === 'income') {
        balanceChange = -(transaction.amount_display);
      } else if (transaction.type === 'expense') {
        balanceChange = transaction.amount_display;
      } else if (transaction.type === 'transfer') {
        balanceChange = transaction.amount_display; // Add back to source
      }

      await tx
        .update(finAccounts)
        .set({ 
          current_balance: sql`${finAccounts.current_balance} + ${balanceChange}`,
          updated_at: new Date(),
        })
        .where(eq(finAccounts.id, transaction.account_id));

      // If transfer, also debit the destination
      if (transaction.type === 'transfer' && transaction.transfer_to_account_id) {
        await tx
          .update(finAccounts)
          .set({ 
            current_balance: sql`${finAccounts.current_balance} - ${transaction.amount_display}`,
            updated_at: new Date(),
          })
          .where(eq(finAccounts.id, transaction.transfer_to_account_id));
      }
    });

    revalidatePath('/finance');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteTransaction] Error:', error);
    return { success: false, error: 'Failed to delete transaction' };
  }
}

// ============================================
// BUDGETS
// ============================================

/**
 * Create a budget
 */
export async function createBudget(input: CreateBudgetInput): Promise<ActionResult<FinBudget>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createBudgetSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const amountCents = toCents(parsed.data.amount);

    const [budget] = await db
      .insert(finBudgets)
      .values({
        user_id: session.id,
        category_id: parsed.data.categoryId,
        amount: amountCents,
        period: parsed.data.period,
        start_date: parsed.data.startDate,
      })
      .returning();

    revalidatePath('/finance');
    return { success: true, data: budget };
  } catch (error) {
    console.error('[createBudget] Error:', error);
    return { success: false, error: 'Failed to create budget' };
  }
}

/**
 * Update a budget
 */
export async function updateBudget(
  budgetId: string, 
  input: UpdateBudgetInput
): Promise<ActionResult<FinBudget>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateBudgetSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finBudgets.user_id })
      .from(finBudgets)
      .where(eq(finBudgets.id, budgetId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Budget not found' };
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.amount) {
      updateData.amount = toCents(parsed.data.amount);
    }

    const [updated] = await db
      .update(finBudgets)
      .set(updateData)
      .where(eq(finBudgets.id, budgetId))
      .returning();

    revalidatePath('/finance');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateBudget] Error:', error);
    return { success: false, error: 'Failed to update budget' };
  }
}

/**
 * Delete a budget
 */
export async function deleteBudget(budgetId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finBudgets.user_id })
      .from(finBudgets)
      .where(eq(finBudgets.id, budgetId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Budget not found' };
    }

    await db.delete(finBudgets).where(eq(finBudgets.id, budgetId));

    revalidatePath('/finance');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteBudget] Error:', error);
    return { success: false, error: 'Failed to delete budget' };
  }
}

// ============================================
// RECURRING (Per Sequence Diagram 7)
// ============================================

/**
 * Create a recurring transaction
 */
export async function createRecurring(input: CreateRecurringInput): Promise<ActionResult<FinRecurring>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createRecurringSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const amountCents = toCents(parsed.data.amount);

    const [recurring] = await db
      .insert(finRecurring)
      .values({
        user_id: session.id,
        account_id: parsed.data.accountId,
        category_id: parsed.data.categoryId ?? null,
        type: parsed.data.type,
        amount: amountCents,
        description: parsed.data.description ?? null,
        frequency: parsed.data.frequency,
        next_due_date: parsed.data.nextDueDate,
        end_date: parsed.data.endDate ?? null,
      })
      .returning();

    revalidatePath('/finance');
    return { success: true, data: recurring };
  } catch (error) {
    console.error('[createRecurring] Error:', error);
    return { success: false, error: 'Failed to create recurring transaction' };
  }
}

/**
 * Update a recurring transaction
 */
export async function updateRecurring(
  recurringId: string, 
  input: UpdateRecurringInput
): Promise<ActionResult<FinRecurring>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateRecurringSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finRecurring.user_id })
      .from(finRecurring)
      .where(eq(finRecurring.id, recurringId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Recurring transaction not found' };
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.amount) {
      updateData.amount = toCents(parsed.data.amount);
    }

    const [updated] = await db
      .update(finRecurring)
      .set(updateData)
      .where(eq(finRecurring.id, recurringId))
      .returning();

    revalidatePath('/finance');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateRecurring] Error:', error);
    return { success: false, error: 'Failed to update recurring transaction' };
  }
}

/**
 * Delete a recurring transaction
 */
export async function deleteRecurring(recurringId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: finRecurring.user_id })
      .from(finRecurring)
      .where(eq(finRecurring.id, recurringId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Recurring transaction not found' };
    }

    await db.delete(finRecurring).where(eq(finRecurring.id, recurringId));

    revalidatePath('/finance');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteRecurring] Error:', error);
    return { success: false, error: 'Failed to delete recurring transaction' };
  }
}

/**
 * Process due recurring transactions (CRON job)
 * This should be called by a scheduled CRON job
 */
export async function processRecurringTransactions(): Promise<{ processed: number; errors: number }> {
  const today = new Date().toISOString().split('T')[0];
  let processed = 0;
  let errors = 0;

  try {
    // Get all due recurring transactions
    const dueRecurring = await db
      .select()
      .from(finRecurring)
      .where(and(
        eq(finRecurring.is_active, true),
        lte(finRecurring.next_due_date, today)
      ));

    for (const recurring of dueRecurring) {
      try {
        // Encrypt amount if possible
        let encryptedAmount: string | null = null;
        try {
          encryptedAmount = encryptAmount(recurring.amount);
        } catch {
          // Continue without encryption
        }

        // Create transaction
        await db.transaction(async (tx) => {
          // Insert transaction
          await tx
            .insert(finTransactions)
            .values({
              user_id: recurring.user_id,
              account_id: recurring.account_id,
              category_id: recurring.category_id,
              type: recurring.type,
              amount_encrypted: encryptedAmount,
              amount_display: recurring.amount,
              description: recurring.description,
              date: today,
              recurring_id: recurring.id,
            });

          // Update account balance
          const balanceChange = recurring.type === 'income' 
            ? recurring.amount 
            : -recurring.amount;
          
          await tx
            .update(finAccounts)
            .set({ 
              current_balance: sql`${finAccounts.current_balance} + ${balanceChange}`,
              updated_at: new Date(),
            })
            .where(eq(finAccounts.id, recurring.account_id));

          // Calculate next due date
          const nextDate = calculateNextDueDate(recurring.next_due_date, recurring.frequency);

          // Check if past end date
          if (recurring.end_date && nextDate > recurring.end_date) {
            await tx
              .update(finRecurring)
              .set({ is_active: false })
              .where(eq(finRecurring.id, recurring.id));
          } else {
            await tx
              .update(finRecurring)
              .set({ next_due_date: nextDate })
              .where(eq(finRecurring.id, recurring.id));
          }
        });

        processed++;
      } catch (error) {
        console.error(`[processRecurring] Error processing ${recurring.id}:`, error);
        errors++;
      }
    }

    revalidatePath('/finance');
  } catch (error) {
    console.error('[processRecurringTransactions] Error:', error);
  }

  return { processed, errors };
}

/**
 * Calculate next due date based on frequency
 */
function calculateNextDueDate(currentDate: string, frequency: string): string {
  const date = new Date(currentDate);
  
  switch (frequency) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  
  return date.toISOString().split('T')[0];
}
