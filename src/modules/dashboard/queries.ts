/**
 * Dashboard Queries
 * 
 * Aggregation queries with caching for the dashboard.
 * Per Phase 4 Implementation Plan - Section 9.1
 */

import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { 
  tasks,
  projects,
  finAccounts,
  finTransactions,
  kbPages,
  type Task,
  type KBPage,
} from '@/lib/db/schema';
import { eq, and, gte, lte, asc, desc, sql, not, inArray } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  netSavings: number;
  currency: string;
}

export interface DashboardData {
  tasks: Task[];
  financial: FinancialSummary;
  notes: KBPage[];
  calendar: Task[];
}

// ============================================
// HELPER: GET DATE STRINGS
// ============================================

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getMonthStartString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
}

function getWeekEndString(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().split('T')[0];
}

// ============================================
// HELPER: GET USER PROJECT IDS
// ============================================

async function getUserProjectIds(userId: string): Promise<string[]> {
  const userProjects = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.user_id, userId));
  
  return userProjects.map(p => p.id);
}

// ============================================
// QUERIES WITH CACHING
// ============================================

/**
 * Get today's incomplete tasks
 * Cached for 60 seconds
 */
async function fetchTodaysTasks(userId: string): Promise<Task[]> {
  const today = getTodayString();
  const projectIds = await getUserProjectIds(userId);
  
  if (projectIds.length === 0) {
    return [];
  }
  
  return db
    .select()
    .from(tasks)
    .where(and(
      inArray(tasks.project_id, projectIds),
      eq(tasks.due_date, today),
      eq(tasks.is_completed, false)
    ))
    .orderBy(asc(tasks.sort_order));
}

export const getTodaysTasks = async (userId: string): Promise<Task[]> => {
  const cachedFetch = unstable_cache(
    () => fetchTodaysTasks(userId),
    [`dashboard-todays-tasks-${userId}`],
    { revalidate: 60 } // 60 seconds
  );
  return cachedFetch();
};

/**
 * Get financial summary for current month
 * Cached for 5 minutes
 */
async function fetchFinancialSummary(userId: string): Promise<FinancialSummary> {
  const monthStart = getMonthStartString();
  const today = getTodayString();

  // Get total balance
  const balanceResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${finAccounts.current_balance}), 0)` })
    .from(finAccounts)
    .where(and(
      eq(finAccounts.user_id, userId),
      eq(finAccounts.is_active, true)
    ));

  // Get monthly income
  const incomeResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${finTransactions.amount_display}), 0)` })
    .from(finTransactions)
    .where(and(
      eq(finTransactions.user_id, userId),
      eq(finTransactions.type, 'income'),
      gte(finTransactions.date, monthStart),
      lte(finTransactions.date, today)
    ));

  // Get monthly expenses
  const expenseResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${finTransactions.amount_display}), 0)` })
    .from(finTransactions)
    .where(and(
      eq(finTransactions.user_id, userId),
      eq(finTransactions.type, 'expense'),
      gte(finTransactions.date, monthStart),
      lte(finTransactions.date, today)
    ));

  const totalBalance = balanceResult[0]?.total ?? 0;
  const monthlyIncome = incomeResult[0]?.total ?? 0;
  const monthlyExpense = expenseResult[0]?.total ?? 0;

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    netSavings: monthlyIncome - monthlyExpense,
    currency: 'IDR', // Default currency
  };
}

export const getFinancialSummary = async (userId: string): Promise<FinancialSummary> => {
  const cachedFetch = unstable_cache(
    () => fetchFinancialSummary(userId),
    [`dashboard-financial-${userId}`],
    { revalidate: 300 } // 5 minutes
  );
  return cachedFetch();
};

/**
 * Get recent notes (pages)
 * Cached for 2 minutes
 */
async function fetchRecentNotes(userId: string): Promise<KBPage[]> {
  return db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.user_id, userId),
      eq(kbPages.is_archived, false)
    ))
    .orderBy(desc(kbPages.updated_at))
    .limit(5);
}

export const getRecentNotes = async (userId: string): Promise<KBPage[]> => {
  const cachedFetch = unstable_cache(
    () => fetchRecentNotes(userId),
    [`dashboard-recent-notes-${userId}`],
    { revalidate: 120 } // 2 minutes
  );
  return cachedFetch();
};

/**
 * Get upcoming tasks for next 7 days
 * Cached for 60 seconds
 */
async function fetchUpcomingTasks(userId: string): Promise<Task[]> {
  const today = getTodayString();
  const weekEnd = getWeekEndString();
  const projectIds = await getUserProjectIds(userId);
  
  if (projectIds.length === 0) {
    return [];
  }
  
  return db
    .select()
    .from(tasks)
    .where(and(
      inArray(tasks.project_id, projectIds),
      eq(tasks.is_completed, false),
      gte(tasks.due_date, today),
      lte(tasks.due_date, weekEnd)
    ))
    .orderBy(asc(tasks.due_date), asc(tasks.sort_order))
    .limit(10);
}

export const getUpcomingTasks = async (userId: string): Promise<Task[]> => {
  const cachedFetch = unstable_cache(
    () => fetchUpcomingTasks(userId),
    [`dashboard-upcoming-tasks-${userId}`],
    { revalidate: 60 } // 60 seconds
  );
  return cachedFetch();
};

/**
 * Get all dashboard data in parallel
 * This is the main aggregator used by the dashboard page
 */
export async function getDashboardData(): Promise<DashboardData | null> {
  const session = await getCurrentSession();
  if (!session) {
    return null;
  }

  // Fetch all data in parallel
  const [todaysTasks, financial, notes, calendar] = await Promise.all([
    getTodaysTasks(session.id),
    getFinancialSummary(session.id),
    getRecentNotes(session.id),
    getUpcomingTasks(session.id),
  ]);

  return {
    tasks: todaysTasks,
    financial,
    notes,
    calendar,
  };
}

// ============================================
// ADDITIONAL DASHBOARD HELPERS
// ============================================

/**
 * Get task completion stats for today
 */
export async function getTodaysTaskStats(): Promise<{ completed: number; total: number }> {
  const session = await getCurrentSession();
  if (!session) {
    return { completed: 0, total: 0 };
  }

  const today = getTodayString();
  const projectIds = await getUserProjectIds(session.id);
  
  if (projectIds.length === 0) {
    return { completed: 0, total: 0 };
  }

  const result = await db
    .select({
      completed: sql<number>`COUNT(*) FILTER (WHERE ${tasks.is_completed} = true)`,
      total: sql<number>`COUNT(*)`,
    })
    .from(tasks)
    .where(and(
      inArray(tasks.project_id, projectIds),
      eq(tasks.due_date, today)
    ));

  return {
    completed: Number(result[0]?.completed ?? 0),
    total: Number(result[0]?.total ?? 0),
  };
}

/**
 * Get count of overdue tasks
 */
export async function getOverdueTaskCount(): Promise<number> {
  const session = await getCurrentSession();
  if (!session) {
    return 0;
  }

  const today = getTodayString();
  const projectIds = await getUserProjectIds(session.id);
  
  if (projectIds.length === 0) {
    return 0;
  }

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(tasks)
    .where(and(
      inArray(tasks.project_id, projectIds),
      eq(tasks.is_completed, false),
      not(sql`${tasks.due_date} IS NULL`),
      sql`${tasks.due_date} < ${today}`
    ));

  return Number(result[0]?.count ?? 0);
}
