/**
 * Finance Queries
 * 
 * Read-only data fetching for finance module.
 * Per Phase 4 Implementation Plan - Section 8.2
 */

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

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface BudgetWithUsage extends FinBudget {
  spent: number;
  remaining: number;
  percentage: number;
  categoryName: string;
}

export interface MonthlyReport {
  month: string;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
}

export interface ExpenseByCategory {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
}

export interface TransactionWithCategory extends FinTransaction {
  categoryName: string;
  categoryIcon: string;
}

// ============================================
// ACCOUNT QUERIES
// ============================================

/**
 * Get all accounts for current user
 */
export async function getAccounts(): Promise<FinAccount[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(finAccounts)
    .where(and(
      eq(finAccounts.user_id, session.id),
      eq(finAccounts.is_active, true)
    ))
    .orderBy(asc(finAccounts.name));
}

/**
 * Get total balance across all accounts
 */
export async function getTotalBalance(): Promise<number> {
  const session = await getCurrentSession();
  if (!session) {
    return 0;
  }

  const result = await db
    .select({ total: sql<number>`SUM(${finAccounts.current_balance})` })
    .from(finAccounts)
    .where(and(
      eq(finAccounts.user_id, session.id),
      eq(finAccounts.is_active, true)
    ));

  return result[0]?.total ?? 0;
}

// ============================================
// CATEGORY QUERIES
// ============================================

/**
 * Get all categories for current user
 */
export async function getCategories(): Promise<FinCategory[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(finCategories)
    .where(eq(finCategories.user_id, session.id))
    .orderBy(asc(finCategories.name));
}

// ============================================
// TRANSACTION QUERIES
// ============================================

export interface TransactionFiltersQuery {
  accountId?: string;
  categoryId?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

/**
 * Get transactions with filters
 */
export async function getTransactions(
  filters: TransactionFiltersQuery = {}
): Promise<FinTransaction[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  const conditions = [eq(finTransactions.user_id, session.id)];
  
  if (filters.accountId) {
    conditions.push(eq(finTransactions.account_id, filters.accountId));
  }
  if (filters.categoryId) {
    conditions.push(eq(finTransactions.category_id, filters.categoryId));
  }
  if (filters.type) {
    conditions.push(eq(finTransactions.type, filters.type));
  }
  if (filters.startDate) {
    conditions.push(gte(finTransactions.date, filters.startDate));
  }
  if (filters.endDate) {
    conditions.push(lte(finTransactions.date, filters.endDate));
  }

  let query = db
    .select()
    .from(finTransactions)
    .where(and(...conditions))
    .orderBy(desc(finTransactions.date));

  if (filters.limit) {
    query = query.limit(filters.limit) as typeof query;
  }
  if (filters.offset) {
    query = query.offset(filters.offset) as typeof query;
  }

  return query;
}

/**
 * Get recent transactions for dashboard
 */
export async function getRecentTransactions(limit: number = 10): Promise<FinTransaction[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(finTransactions)
    .where(eq(finTransactions.user_id, session.id))
    .orderBy(desc(finTransactions.date), desc(finTransactions.created_at))
    .limit(limit);
}

/**
 * Get recent transactions with category info
 */
export async function getRecentTransactionsWithCategory(limit: number = 10): Promise<TransactionWithCategory[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  const txns = await db
    .select()
    .from(finTransactions)
    .where(eq(finTransactions.user_id, session.id))
    .orderBy(desc(finTransactions.date), desc(finTransactions.created_at))
    .limit(limit);

  const txnsWithCategory: TransactionWithCategory[] = [];

  for (const tx of txns) {
    let categoryName = 'Uncategorized';
    let categoryIcon = '📄';

    if (tx.category_id) {
      const cat = await db
        .select({ name: finCategories.name, icon: finCategories.icon })
        .from(finCategories)
        .where(eq(finCategories.id, tx.category_id))
        .limit(1);
      
      if (cat.length > 0) {
        categoryName = cat[0].name;
        categoryIcon = cat[0].icon || '📄';
      }
    }

    txnsWithCategory.push({
      ...tx,
      categoryName,
      categoryIcon
    });
  }

  return txnsWithCategory;
}

// ============================================
// BUDGET QUERIES
// ============================================

/**
 * Get budgets with current usage
 */
export async function getBudgetsWithUsage(): Promise<BudgetWithUsage[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  const budgets = await db
    .select()
    .from(finBudgets)
    .where(and(
      eq(finBudgets.user_id, session.id),
      eq(finBudgets.is_active, true)
    ));

  const budgetsWithUsage: BudgetWithUsage[] = [];

  for (const budget of budgets) {
    // Get category name
    const category = await db
      .select({ name: finCategories.name })
      .from(finCategories)
      .where(eq(finCategories.id, budget.category_id))
      .limit(1);

    // Calculate period start/end
    const now = new Date();
    let periodStart: Date;
    let periodEnd: Date;

    if (budget.period === 'monthly') {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else {
      periodStart = new Date(now.getFullYear(), 0, 1);
      periodEnd = new Date(now.getFullYear(), 11, 31);
    }

    // Get spent amount
    const spentResult = await db
      .select({ total: sql<number>`COALESCE(SUM(${finTransactions.amount_display}), 0)` })
      .from(finTransactions)
      .where(and(
        eq(finTransactions.user_id, session.id),
        eq(finTransactions.category_id, budget.category_id),
        eq(finTransactions.type, 'expense'),
        gte(finTransactions.date, periodStart.toISOString().split('T')[0]),
        lte(finTransactions.date, periodEnd.toISOString().split('T')[0])
      ));

    const spent = spentResult[0]?.total ?? 0;
    const remaining = Math.max(0, budget.amount - spent);
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    budgetsWithUsage.push({
      ...budget,
      spent,
      remaining,
      percentage: Math.min(100, percentage),
      categoryName: category[0]?.name ?? 'Unknown',
    });
  }

  return budgetsWithUsage;
}

// ============================================
// RECURRING QUERIES
// ============================================

/**
 * Get active recurring transactions
 */
export async function getRecurringTransactions(): Promise<FinRecurring[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(finRecurring)
    .where(and(
      eq(finRecurring.user_id, session.id),
      eq(finRecurring.is_active, true)
    ))
    .orderBy(asc(finRecurring.next_due_date));
}

// ============================================
// REPORT QUERIES
// ============================================

/**
 * Get monthly financial report
 */
export async function getMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
  const session = await getCurrentSession();
  if (!session) {
    return { month: '', totalIncome: 0, totalExpense: 0, netSavings: 0 };
  }

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]; // Last day of month

  // Get income
  const incomeResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${finTransactions.amount_display}), 0)` })
    .from(finTransactions)
    .where(and(
      eq(finTransactions.user_id, session.id),
      eq(finTransactions.type, 'income'),
      gte(finTransactions.date, startDate),
      lte(finTransactions.date, endDate)
    ));

  // Get expenses
  const expenseResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${finTransactions.amount_display}), 0)` })
    .from(finTransactions)
    .where(and(
      eq(finTransactions.user_id, session.id),
      eq(finTransactions.type, 'expense'),
      gte(finTransactions.date, startDate),
      lte(finTransactions.date, endDate)
    ));

  const totalIncome = incomeResult[0]?.total ?? 0;
  const totalExpense = expenseResult[0]?.total ?? 0;

  return {
    month: `${year}-${String(month).padStart(2, '0')}`,
    totalIncome,
    totalExpense,
    netSavings: totalIncome - totalExpense,
  };
}

/**
 * Get expenses grouped by category
 */
export async function getExpensesByCategory(
  startDate: string,
  endDate: string
): Promise<ExpenseByCategory[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Get all expense transactions in range grouped by category
  const results = await db
    .select({
      category_id: finTransactions.category_id,
      total: sql<number>`SUM(${finTransactions.amount_display})`,
    })
    .from(finTransactions)
    .where(and(
      eq(finTransactions.user_id, session.id),
      eq(finTransactions.type, 'expense'),
      gte(finTransactions.date, startDate),
      lte(finTransactions.date, endDate)
    ))
    .groupBy(finTransactions.category_id);

  // Calculate total for percentage
  const grandTotal = results.reduce((sum, r) => sum + (r.total ?? 0), 0);

  // Get category names
  const expensesByCategory: ExpenseByCategory[] = [];
  for (const result of results) {
    if (!result.category_id) continue;

    const category = await db
      .select({ name: finCategories.name })
      .from(finCategories)
      .where(eq(finCategories.id, result.category_id))
      .limit(1);

    expensesByCategory.push({
      categoryId: result.category_id,
      categoryName: category[0]?.name ?? 'Uncategorized',
      amount: result.total ?? 0,
      percentage: grandTotal > 0 ? ((result.total ?? 0) / grandTotal) * 100 : 0,
    });
  }

  return expensesByCategory.sort((a, b) => b.amount - a.amount);
}
