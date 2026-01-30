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
import { createPage } from "@/modules/knowledge/actions"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  parentId: z.string().optional().nullable(),
})

type FormValues = z.infer<typeof schema>

interface CreatePageDialogProps {
  pages?: { id: string; title: string }[]
  children?: React.ReactNode
}

export function CreatePageDialog({ pages = [], children }: CreatePageDialogProps) {
  const [open, setOpen] = React.useState(false)
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  // Register Select
  React.useEffect(() => {
    register("parentId")
  }, [register])

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createPage({
        title: data.title,
        parentId: data.parentId || undefined
      })

      if (result.success) {
        toast.success("Page created")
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
            <Plus className="w-4 h-4 mr-2" /> New Page
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>Create Page</DialogTitle>
          <DialogDescription>
            Create a new document in your knowledge base.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} className="border-2 border-black" />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="parentId">Parent Page (Optional)</Label>
            <Select onValueChange={(v) => setValue("parentId", v === "none" ? null : v)}>
                <SelectTrigger className="border-2 border-black">
                    <SelectValue placeholder="No Parent (Root Page)" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">No Parent (Root Page)</SelectItem>
                    {pages.map(page => (
                        <SelectItem key={page.id} value={page.id}>{page.title}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Page"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
