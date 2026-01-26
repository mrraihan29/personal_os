"use client"

import { AppShell } from "@/components/layout/shell"
import { WelcomeBanner } from "@/components/dashboard/widgets/welcome-banner"
import { QuickActions } from "@/components/dashboard/widgets/quick-actions"
import { TasksWidget } from "@/components/dashboard/widgets/tasks-widget"
import { FinanceWidget } from "@/components/dashboard/widgets/finance-widget"
import { Card } from "@/components/ui/card"

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {/* ROW 1 */}
        <div className="md:col-span-2">
          <WelcomeBanner />
        </div>
        <div className="md:col-span-1">
           {/* SYSTEM STATUS PLACEHOLDER / CLOCK */}
           <Card className="h-full p-6 flex flex-col justify-center items-center bg-accent text-black border-thick">
              <div className="text-4xl font-bold font-mono tracking-tighter">10:42</div>
              <div className="font-bold text-sm">SYSTEM ONLINE</div>
           </Card>
        </div>
        <div className="md:col-span-1">
          <QuickActions />
        </div>

        {/* ROW 2 */}
        <div className="md:col-span-2 row-span-2 min-h-[400px]">
          <TasksWidget />
        </div>
        <div className="md:col-span-2 min-h-[250px]">
          <FinanceWidget />
        </div>

        {/* ROW 3 */}
        <div className="md:col-span-1 min-h-[200px]">
           <Card className="h-full p-4 border-dashed border-2 bg-muted/20 flex items-center justify-center">
             <span className="text-muted-foreground font-mono text-xs">CALENDAR WIDGET</span>
           </Card>
        </div>
        <div className="md:col-span-1 min-h-[200px]">
           <Card className="h-full p-4 border-dashed border-2 bg-muted/20 flex items-center justify-center">
             <span className="text-muted-foreground font-mono text-xs">NOTES WIDGET</span>
           </Card>
        </div>
      </div>
    </AppShell>
  )
}
