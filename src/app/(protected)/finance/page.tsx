import { AppShell } from "@/components/layout/shell"
import { AccountCard } from "@/components/finance/account-card"
import { TransactionList } from "@/components/finance/transaction-list"
import { MaskedValue } from "@/components/security/masked-value"
import { getAccounts, getRecentTransactionsWithCategory, getCategories, getTotalBalance } from "@/modules/finance/queries"
import { CreateAccountDialog } from "@/components/finance/create-account-dialog"
import { CreateTransactionDialog } from "@/components/finance/create-transaction-dialog"

export default async function FinancePage() {
  const accounts = await getAccounts()
  const transactions = await getRecentTransactionsWithCategory(10)
  const categories = await getCategories()
  const totalBalance = await getTotalBalance()

  const formatCurrency = (amountInCents: number) => {
    return new Intl.NumberFormat("id-ID").format(amountInCents / 100)
  }

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">FINANCE</h1>
          <p className="text-muted-foreground font-mono text-sm max-w-md">
            Track your net worth, expenses, and transaction history.
          </p>
        </div>
        <div className="flex gap-2">
            <CreateAccountDialog />
            <div className="hidden md:block">
               {/* Hide Tx Dialog if no accounts */}
               {accounts.length > 0 && (
                   <CreateTransactionDialog 
                        accounts={accounts.map(a => ({ id: a.id, name: a.name }))} 
                        categories={categories.map(c => ({ id: c.id, name: c.name }))}
                    />
               )}
            </div>
        </div>
      </div>

      {/* NET WORTH */}
      <div className="bg-black text-white p-6 mb-8 shadow-hard border-2 border-primary">
        <p className="text-sm font-mono uppercase tracking-widest text-gray-400 mb-2">Total Net Worth</p>
        <div className="text-4xl md:text-5xl font-bold font-mono text-primary">
          Rp <MaskedValue value={formatCurrency(totalBalance)} />
        </div>
      </div>

      {/* ACCOUNTS */}
      <div className="mb-8">
        <h2 className="text-lg font-bold mb-4 uppercase tracking-wide">Accounts</h2>
        {accounts.length === 0 ? (
             <div className="p-8 border-2 border-dashed border-black/20 text-center rounded-lg">
                 <p className="text-muted-foreground mb-4">No accounts found.</p>
                 <CreateAccountDialog />
             </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account) => (
                <AccountCard 
                    key={account.id} 
                    account={{
                        id: account.id,
                        name: account.name,
                        type: account.type,
                        current_balance: account.current_balance || 0
                    }} 
                />
            ))}
            </div>
        )}
      </div>

      {/* RECENT TRANSACTIONS */}
      <div>
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold uppercase tracking-wide">Recent Transactions</h2>
             {/* Mobile Tx Button */}
             <div className="md:hidden">
                {accounts.length > 0 && (
                   <CreateTransactionDialog 
                        accounts={accounts.map(a => ({ id: a.id, name: a.name }))} 
                        categories={categories.map(c => ({ id: c.id, name: c.name }))}
                    />
               )}
             </div>
        </div>
        
        <TransactionList 
            transactions={transactions.map(t => ({
                id: t.id,
                date: t.date,
                description: t.description,
                amount_display: t.amount_display,
                type: t.type as any,
                categoryName: t.categoryName,
                categoryIcon: t.categoryIcon
            }))} 
        />
      </div>
    </AppShell>
  )
}
