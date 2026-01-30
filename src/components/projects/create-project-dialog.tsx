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
import { createProject } from "@/modules/projects/actions"
import { toast } from "sonner"
import { Plus } from "lucide-react"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  color: z.string().default("#000000"),
})

type FormValues = z.infer<typeof schema>

export function CreateProjectDialog() {
  const [open, setOpen] = React.useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      color: "#000000",
      description: ""
    }
  })

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createProject(data)
      if (result.success) {
        toast.success("Project created")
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
        <Button>
          <Plus className="w-4 h-4 mr-2" /> New Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
          <DialogDescription>
            Create a new project workspace.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} className="border-2 border-black focus-visible:ring-0 focus-visible:ring-offset-0" />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input id="description" {...register("description")} className="border-2 border-black focus-visible:ring-0 focus-visible:ring-offset-0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <div className="flex items-center gap-2">
                <Input type="color" id="color" {...register("color")} className="w-12 h-10 p-1 border-2 border-black" />
                <span className="text-xs text-muted-foreground">Pick a theme color</span>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
