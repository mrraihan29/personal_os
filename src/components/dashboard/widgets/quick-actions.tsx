"use client"

import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Wallet, FileText, Calendar } from "lucide-react"

export function QuickActions() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="py-4">
        <CardTitle className="text-lg">QUICK ACTIONS</CardTitle>
      </CardHeader>
      <div className="p-4 grid grid-cols-2 gap-3 flex-1">
        <Button variant="default" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
          <Plus className="w-6 h-6" />
          <span className="text-xs">New Task</span>
        </Button>
        <Button variant="secondary" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
          <Wallet className="w-6 h-6" />
          <span className="text-xs">Add Expense</span>
        </Button>
        <Button variant="outline" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
          <FileText className="w-6 h-6" />
          <span className="text-xs">New Note</span>
        </Button>
        <Button variant="outline" className="w-full h-full flex flex-col gap-1 items-center justify-center p-2">
          <Calendar className="w-6 h-6" />
          <span className="text-xs">Event</span>
        </Button>
      </div>
    </Card>
  )
}
