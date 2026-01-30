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
import { createAccount } from "@/modules/finance/actions"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["bank", "wallet", "e-wallet", "credit"]),
  initialBalance: z.string().transform(v => Number(v) || 0), // Handle as string input, convert to number
  currency: z.string().default("IDR"),
})

type FormValues = {
  name: string
  type: "bank" | "wallet" | "e-wallet" | "credit"
  initialBalance: number
  currency: string
}

export function CreateAccountDialog() {
  const [open, setOpen] = React.useState(false)
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "bank",
      currency: "IDR"
    }
  })

  // Register select
  React.useEffect(() => {
    register("type")
  }, [register])

  const onSubmit = async (data: FormValues) => {
    try {
      // @ts-ignore - zod schema alignment
      const result = await createAccount({
        name: data.name,
        type: data.type as any,
        initialBalance: data.initialBalance,
        currency: data.currency
      })

      if (result.success) {
        toast.success("Account created")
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
        <Button variant="outline" className="border-2 border-black">
          <Plus className="w-4 h-4 mr-2" /> Add Account
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>Add Account</DialogTitle>
          <DialogDescription>
            Create a new financial account to track.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Account Name</Label>
            <Input id="name" {...register("name")} className="border-2 border-black" />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select onValueChange={(v) => setValue("type", v as any)} defaultValue="bank">
                <SelectTrigger className="border-2 border-black">
                    <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="bank">Bank</SelectItem>
                    <SelectItem value="wallet">Cash Wallet</SelectItem>
                    <SelectItem value="e-wallet">E-Wallet</SelectItem>
                    <SelectItem value="credit">Credit Card</SelectItem>
                </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="initialBalance">Initial Balance</Label>
            <Input type="number" id="initialBalance" {...register("initialBalance")} className="border-2 border-black" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
