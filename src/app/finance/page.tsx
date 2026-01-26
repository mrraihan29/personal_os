"use client"

import { AppShell } from "@/components/layout/shell"
import { AccountCard, Account } from "@/components/finance/account-card"
import { BudgetCard, Budget } from "@/components/finance/budget-card"
import { TransactionList, Transaction } from "@/components/finance/transaction-list"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MaskedValue } from "@/components/security/masked-value"
import { Plus, ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react"

// Mock Data
const MOCK_ACCOUNTS: Account[] = [
  { id: "acc1", name: "BCA Bank", type: "bank", balance: 85000000 },
  { id: "acc2", name: "Cash Wallet", type: "wallet", balance: 2500000 },
  { id: "acc3", name: "GoPay", type: "ewallet", balance: 750000 },
]

const MOCK_BUDGETS: Budget[] = [
  { id: "b1", categoryName: "Food", categoryIcon: "🍔", limit: 2000000, spent: 1200000 },
  { id: "b2", categoryName: "Transport", categoryIcon: "🚗", limit: 1500000, spent: 1425000 },
  { id: "b3", categoryName: "Entertainment", categoryIcon: "🎬", limit: 1000000, spent: 450000 },
  { id: "b4", categoryName: "Shopping", categoryIcon: "🛍️", limit: 2000000, spent: 1800000 },
]

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: "tx1", date: "27 Jan", description: "Coffee - Starbucks", amount: 75000, type: "expense", category: "Food", categoryIcon: "☕" },
  { id: "tx2", date: "26 Jan", description: "Salary - January", amount: 25000000, type: "income", category: "Income", categoryIcon: "💼" },
  { id: "tx3", date: "25 Jan", description: "Rent Payment", amount: 5000000, type: "expense", category: "Housing", categoryIcon: "🏠" },
  { id: "tx4", date: "24 Jan", description: "Freelance Project", amount: 3500000, type: "income", category: "Income", categoryIcon: "💻" },
  { id: "tx5", date: "23 Jan", description: "Grocery Shopping", amount: 450000, type: "expense", category: "Food", categoryIcon: "🛒" },
]

export default function FinancePage() {
  const totalBalance = MOCK_ACCOUNTS.reduce((sum, acc) => sum + acc.balance, 0)
  const totalIncome = MOCK_TRANSACTIONS.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = MOCK_TRANSACTIONS.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID").format(amount)
  }

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">FINANCE</h1>
          <p className="text-muted-foreground font-mono text-sm">JANUARY 2026</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> Add Transaction
        </Button>
      </div>

      {/* SUMMARY ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-black text-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-xs font-mono uppercase text-neutral-400">Total Balance</span>
            </div>
            <div className="text-3xl font-bold font-mono">
              Rp <MaskedValue value={formatCurrency(totalBalance)} className="text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-500 border-2">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-green-600">
              <ArrowUpRight className="w-5 h-5" />
              <span className="text-xs font-mono uppercase">Income</span>
            </div>
            <div className="text-2xl font-bold font-mono text-green-600">
              + Rp <MaskedValue value={formatCurrency(totalIncome)} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500 border-2">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-red-600">
              <ArrowDownRight className="w-5 h-5" />
              <span className="text-xs font-mono uppercase">Expense</span>
            </div>
            <div className="text-2xl font-bold font-mono text-red-600">
              - Rp <MaskedValue value={formatCurrency(totalExpense)} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ACCOUNTS */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-xl">ACCOUNTS</h2>
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_ACCOUNTS.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      </div>

      {/* BUDGETS */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-xl">BUDGETS</h2>
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOCK_BUDGETS.map((budget) => (
            <BudgetCard key={budget.id} budget={budget} />
          ))}
        </div>
      </div>

      {/* TRANSACTIONS */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-xl">RECENT TRANSACTIONS</h2>
          <Button variant="ghost" size="sm">View All</Button>
        </div>
        <TransactionList transactions={MOCK_TRANSACTIONS} />
      </div>
    </AppShell>
  )
}
