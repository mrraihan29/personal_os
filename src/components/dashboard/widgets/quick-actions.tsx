"use client"

import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Wallet, FileText, Calendar } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { CreateTaskDialog } from "@/components/projects/create-task-dialog"
import { CreateTransactionDialog } from "@/components/finance/create-transaction-dialog"

interface QuickActionsProps {
  accounts: { id: string; name: string }[]
  categories: { id: string; name: string }[]
}

export function QuickActions({ accounts, categories }: QuickActionsProps) {
  const router = useRouter()
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="py-4">
        <CardTitle className="text-lg">QUICK ACTIONS</CardTitle>
      </CardHeader>
      <div className="p-4 grid grid-cols-2 gap-3 flex-1">
        <CreateTaskDialog>
            <Button variant="default" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
            <Plus className="w-6 h-6" />
            <span className="text-xs">New Task</span>
            </Button>
        </CreateTaskDialog>

        <CreateTransactionDialog accounts={accounts} categories={categories}>
            <Button variant="secondary" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
            <Wallet className="w-6 h-6" />
            <span className="text-xs">Add Expense</span>
            </Button>
        </CreateTransactionDialog>

        <Button 
            variant="outline" 
            className="w-full h-full flex flex-col gap-1 items-center justify-center p-2"
            onClick={() => router.push("/knowledge")}
        >
          <FileText className="w-6 h-6" />
          <span className="text-xs">New Note</span>
        </Button>
        
        <Button 
            variant="outline" 
            className="w-full h-full flex flex-col gap-1 items-center justify-center p-2"
            onClick={() => toast.info("Functionality Coming Soon")}
        >
          <Calendar className="w-6 h-6" />
          <span className="text-xs">Event</span>
        </Button>
      </div>
    </Card>
  )
}
