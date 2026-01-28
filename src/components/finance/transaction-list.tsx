"use client"

import { MaskedValue } from "@/components/security/masked-value"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export interface Transaction {
  id: string
  date: string
  description: string | null
  amount_display: number // in cents
  type: "income" | "expense" | "transfer"
  categoryName: string
  categoryIcon: string
}

interface TransactionListProps {
  transactions: Transaction[]
}

export function TransactionList({ transactions }: TransactionListProps) {
  const formatCurrency = (amountInCents: number) => {
    return new Intl.NumberFormat("id-ID").format(Math.abs(amountInCents / 100))
  }

  if (transactions.length === 0) {
      return (
          <div className="border-thick border-black bg-white shadow-hard p-6 text-center text-muted-foreground font-mono">
              No recent transactions.
          </div>
      )
  }

  return (
    <div className="border-thick border-black bg-white shadow-hard overflow-hidden">
      {/* HEADER */}
      <div className="grid grid-cols-12 gap-4 bg-black text-white p-4 font-bold text-xs uppercase tracking-wider">
        <div className="col-span-3 md:col-span-2">Date</div>
        <div className="col-span-5 md:col-span-6">Description</div>
        <div className="col-span-4 md:col-span-2 hidden md:block">Category</div>
        <div className="col-span-4 md:col-span-2 text-right">Amount</div>
      </div>

      {/* ROWS */}
      {transactions.map((tx, idx) => (
        <div 
          key={tx.id}
          className={cn(
            "grid grid-cols-12 gap-4 p-4 border-b-2 border-black last:border-0 hover:bg-accent transition-colors items-center",
            idx % 2 === 1 && "bg-muted/30"
          )}
        >
          <div className="col-span-3 md:col-span-2 font-mono text-xs md:text-sm text-muted-foreground">
            {tx.date}
          </div>
          <div className="col-span-5 md:col-span-6 flex items-center gap-2 overflow-hidden">
            <span className="hidden md:inline">{tx.categoryIcon}</span>
            <span className="font-medium truncate">{tx.description || "No description"}</span>
          </div>
          <div className="col-span-2 hidden md:block">
            <Badge variant="outline" className="text-[10px] truncate max-w-full">
              {tx.categoryName}
            </Badge>
          </div>
          <div className={cn(
            "col-span-4 md:col-span-2 text-right font-mono font-bold text-xs md:text-sm",
            tx.type === "income" ? "text-green-600" : "text-red-600"
          )}>
            {tx.type === "income" ? "+" : "-"} Rp{" "}
            <MaskedValue value={formatCurrency(tx.amount_display)} />
          </div>
        </div>
      ))}
    </div>
  )
}
