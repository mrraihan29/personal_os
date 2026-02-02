import { WelcomeBanner } from "@/components/dashboard/widgets/welcome-banner"
import { WeatherWidget } from "@/components/dashboard/widgets/weather-widget"
import { UrgentTask } from "@/components/dashboard/widgets/urgent-task"
import { QuickActions } from "@/components/dashboard/widgets/quick-actions"
import { FinanceWidget } from "@/components/dashboard/widgets/finance-widget"
import { DailyFocusWidget } from "@/components/dashboard/widgets/daily-focus-widget"
import { getTodaysTasks } from "@/modules/projects/queries" // Keep for urgent task logic if needed
import { getTotalBalance, getMonthlyReport, getAccounts, getCategories } from "@/modules/finance/queries"
import { ErrorBoundary } from "@/components/global-error-boundary"

export default async function DashboardPage() {
  // Fetch Projects Data
  // Fetch Projects Data (Only needed for Urgent Task calculation now)
  const rawTasks = await getTodaysTasks()
  const todaysTasks = rawTasks.map(t => ({
      ...t,
      priority: t.priority as "high" | "medium" | "low" | "none" | null,
      is_completed: t.is_completed || false
  }))

  // Fetch Finance Data
  const now = new Date()
  const totalBalance = await getTotalBalance()
  const monthlyStats = await getMonthlyReport(now.getFullYear(), now.getMonth() + 1)
  const accounts = await getAccounts()
  const categories = await getCategories()

  // Finance Data Object
  const financeData = {
    totalBalance: totalBalance / 100, // DB is cents
    income: monthlyStats.totalIncome / 100,
    expense: monthlyStats.totalExpense / 100,
    netSavings: monthlyStats.netSavings / 100
  }

  // Urgent Task Logic
  const urgentTask = todaysTasks.find(t => t.priority === 'high') || todaysTasks[0]

  return (
    <ErrorBoundary>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {/* ROW 1: Banner, Weather, Urgent */}
        <div className="md:col-span-2">
          <WelcomeBanner />
        </div>
        <div className="md:col-span-1">
           <WeatherWidget />
        </div>
        <div className="md:col-span-1">
           {/* URGENT TASK / FOCUS */}
           <UrgentTask task={urgentTask} />
        </div>

        {/* ROW 2: Main Content Area */}
        {/* LEFT COLUMN: Tasks (Tall) */}
        <div className="md:col-span-2 min-h-[500px]">
          <DailyFocusWidget />
        </div>

        {/* RIGHT COLUMN: Finance & Quick Actions (Stacked) */}
        <div className="md:col-span-2 flex flex-col gap-6">
          <FinanceWidget data={financeData} />
          <QuickActions accounts={accounts} categories={categories} />
        </div>
      </div>
    </ErrorBoundary>
  )
}
