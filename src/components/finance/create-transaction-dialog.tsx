"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createTransaction } from "@/modules/finance/actions"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Basic schema - should ideally reuse shared validation but simpler for client form state
const schema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.coerce.number().min(1, "Amount is required"),
  type: z.enum(["income", "expense"]),
  accountId: z.string().min(1, "Account is required"),
  categoryId: z.string().optional(),
  date: z.string()
})

type FormValues = z.infer<typeof schema>

interface CreateTransactionDialogProps {
  accounts: { id: string; name: string }[]
  categories: { id: string; name: string }[]
  children?: React.ReactNode
}

export function CreateTransactionDialog({ accounts, categories, children }: CreateTransactionDialogProps) {
  const [open, setOpen] = React.useState(false)
  // @ts-ignore - zod type inference with conditional is tricky, simpler to cast or ignore for simple forms
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "expense",
      date: new Date().toISOString().split('T')[0],
      amount: 0
    }
  })

  // Register selects
  React.useEffect(() => {
    register("type")
    register("accountId")
    register("categoryId")
  }, [register])

  const type = watch("type")

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createTransaction({
        accountId: data.accountId,
        categoryId: data.categoryId || undefined,
        type: data.type,
        amount: data.amount,
        description: data.description,
        date: data.date,
        // No transfer support in this simplified dialog yet
      })

      if (result.success) {
        toast.success("Transaction recording")
        setOpen(false)
        reset()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
        // eslint-disable-next-line
      console.error(error)
      toast.error("Something went wrong")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
            <Button>
            <Plus className="w-4 h-4 mr-2" /> Add Transaction
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>New Transaction</DialogTitle>
          <DialogDescription>
            Record income or expense.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select onValueChange={(v) => setValue("type", v as any)} defaultValue="expense">
                    <SelectTrigger className="border-2 border-black">
                        <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input type="date" id="date" {...register("date")} className="border-2 border-black" />
              </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" {...register("description")} className="border-2 border-black" />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input type="number" id="amount" {...register("amount")} className="border-2 border-black" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountId">Account</Label>
            <Select onValueChange={(v) => setValue("accountId", v)}>
                <SelectTrigger className="border-2 border-black">
                    <SelectValue placeholder="Select Account" />
                </SelectTrigger>
                <SelectContent>
                    {accounts.map(acc => (
                        <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {errors.accountId && <p className="text-sm text-red-500">{errors.accountId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">Category</Label>
            <Select onValueChange={(v) => setValue("categoryId", v)}>
                <SelectTrigger className="border-2 border-black">
                    <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
