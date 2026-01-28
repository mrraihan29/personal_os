"use client"

import { Card, CardContent } from "@/components/ui/card"
import { MaskedValue } from "@/components/security/masked-value"
import { cn } from "@/lib/utils"
import { Wallet, Building2, Smartphone, CreditCard } from "lucide-react"

// Updated to match DB model more closely or mapped
export interface Account {
  id: string
  name: string
  type: string
  current_balance: number // in cents
}

interface AccountCardProps {
  account: Account
  className?: string
}

export function AccountCard({ account, className }: AccountCardProps) {
  const icons: Record<string, any> = {
    bank: Building2,
    wallet: Wallet,
    "e-wallet": Smartphone,
    credit: CreditCard,
  }
  const Icon = icons[account.type] || Wallet

  const formatCurrency = (amountInCents: number) => {
    // Convert cents to currency unit
    return new Intl.NumberFormat("id-ID").format(amountInCents / 100)
  }

  return (
    <Card className={cn("hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform border-thick border-black shadow-hard", className)}>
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
              Rp <MaskedValue value={formatCurrency(account.current_balance)} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
