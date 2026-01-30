"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { AlertCircle } from "lucide-react"

export interface Budget {
  id: string
  categoryName: string
  categoryIcon: string
  limit: number
  spent: number
}

interface BudgetCardProps {
  budget: Budget
  className?: string
}

export function BudgetCard({ budget, className }: BudgetCardProps) {
  const percentage = Math.min((budget.spent / budget.limit) * 100, 100)
  
  const getProgressColor = () => {
    if (percentage > 90) return "bg-danger"
    if (percentage > 75) return "bg-secondary"
    return "bg-primary"
  }

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`
    }
    return new Intl.NumberFormat("id-ID").format(amount)
  }

  return (
    <Card className={cn("hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform", className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{budget.categoryIcon}</span>
            <h4 className="font-bold text-sm uppercase">{budget.categoryName}</h4>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            Rp {formatCurrency(budget.limit)}
          </span>
        </div>

        {/* PROGRESS BAR */}
        <div className="h-2 w-full bg-muted border border-black overflow-hidden mb-2">
          <div 
            className={cn("h-full transition-all", getProgressColor())}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between text-xs font-mono">
          <span className={cn(
            "flex items-center gap-1",
            percentage > 90 && "text-red-600 font-bold"
          )}>
            {percentage > 90 && <AlertCircle className="w-3 h-3 text-red-600 fill-white" />}
            {percentage.toFixed(0)}% Used
          </span>
          <span className="text-muted-foreground">
            Rp {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
