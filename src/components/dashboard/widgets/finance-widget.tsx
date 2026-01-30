"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { MaskedValue } from "@/components/security/masked-value"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { useUIStore } from "@/lib/store/ui-store"
import { cn } from "@/lib/utils"

interface FinanceWidgetProps {
    data: {
        totalBalance: number
        income: number
        expense: number
        netSavings: number
    }
}

export function FinanceWidget({ data }: FinanceWidgetProps) {
  // Simple budget calc placeholder (income vs expense ratio?)
  const budgetUsage = data.income > 0 ? (data.expense / data.income) * 100 : 0
  
  const { isPrivacyMode, togglePrivacyMode } = useUIStore()

  return (
    <Card className="h-full bg-black text-white border-thick border-white/20 shadow-hard">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-white font-heading text-lg">FINANCIAL SNAPSHOT</CardTitle>
        <button 
           onClick={togglePrivacyMode}
           className={cn(
               "text-xs font-mono border border-white/20 px-2 py-1 hover:bg-white/10 transition-colors uppercase",
               isPrivacyMode && "bg-white text-black hover:bg-white/90"
           )}
        >
            {isPrivacyMode ? "UNMASK" : "MASK ALL"}
        </button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-xs text-neutral-400 font-mono uppercase tracking-widest mb-1">Total Balance</p>
          <div className="text-3xl font-bold text-primary font-mono">
            <span className="mr-1">Rp</span>
            <MaskedValue value={data.totalBalance.toLocaleString("id-ID")} className="text-primary" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 border border-white/20 bg-white/5">
            <div className="flex items-center gap-2 mb-1 text-green-400">
              <ArrowUpRight className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Income</span>
            </div>
            <div className="font-mono text-lg">
              <MaskedValue value={data.income.toLocaleString("id-ID")} />
            </div>
          </div>
          
          <div className="p-3 border border-white/20 bg-white/5">
            <div className="flex items-center gap-2 mb-1 text-red-400">
              <ArrowDownRight className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Expense</span>
            </div>
            <div className="font-mono text-lg">
              <MaskedValue value={data.expense.toLocaleString("id-ID")} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
