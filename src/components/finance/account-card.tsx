"use client"

import { Card, CardContent } from "@/components/ui/card"
import { MaskedValue } from "@/components/security/masked-value"
import { cn } from "@/lib/utils"
import { Wallet, Building2, Smartphone } from "lucide-react"

export interface Account {
  id: string
  name: string
  type: "bank" | "wallet" | "ewallet"
  balance: number
}

interface AccountCardProps {
  account: Account
  className?: string
}

export function AccountCard({ account, className }: AccountCardProps) {
  const icons = {
    bank: Building2,
    wallet: Wallet,
    ewallet: Smartphone,
  }
  const Icon = icons[account.type]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID").format(amount)
  }

  return (
    <Card className={cn("hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform", className)}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-black text-white">
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">
              {account.type.toUpperCase()}
            </p>
            <h3 className="font-bold text-lg">{account.name}</h3>
            <div className="text-2xl font-mono font-bold mt-2 text-primary">
              Rp <MaskedValue value={formatCurrency(account.balance)} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
