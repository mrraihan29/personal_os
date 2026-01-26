"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { MaskedValue } from "@/components/security/masked-value"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"

export function FinanceWidget() {
  return (
    <Card className="h-full bg-black text-white">
      <CardHeader>
        <CardTitle className="text-white">FINANCIAL SNAPSHOT</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-xs text-neutral-400 font-mono uppercase tracking-widest mb-1">Total Balance</p>
          <div className="text-3xl font-bold text-primary font-mono">
            <span className="mr-1">Rp</span>
            <MaskedValue value="150.000.000" className="text-primary" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 border border-white/20 bg-white/5">
            <div className="flex items-center gap-2 mb-1 text-green-400">
              <ArrowUpRight className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Income</span>
            </div>
            <p className="font-mono text-lg">
              <MaskedValue value="25.000.000" />
            </p>
          </div>
          
          <div className="p-3 border border-white/20 bg-white/5">
            <div className="flex items-center gap-2 mb-1 text-red-400">
              <ArrowDownRight className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Expense</span>
            </div>
             <p className="font-mono text-lg">
              <MaskedValue value="12.500.000" />
            </p>
          </div>
        </div>

        <div className="h-2 w-full bg-white/20 rounded-none overflow-hidden mt-4">
          <div className="h-full bg-green-400 w-[60%]" />
        </div>
        <p className="text-[10px] text-center text-neutral-500 font-mono">
          BUDGET USAGE: 60%
        </p>
      </CardContent>
    </Card>
  )
}
