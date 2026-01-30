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
import { createTask } from "@/modules/projects/actions"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
})

type FormValues = {
  title: string
  priority: "low" | "medium" | "high"
  dueDate?: string
  projectId?: string
}

interface CreateTaskDialogProps {
  projectId?: string
  projects?: { id: string; name: string }[]
  children?: React.ReactNode
}

export function CreateTaskDialog({ projectId, projects = [], children }: CreateTaskDialogProps) {
  const [open, setOpen] = React.useState(false)
  
  // Dynamic schema based on props would be better, but we can refine in submit
  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    priority: z.enum(["low", "medium", "high"]),
    dueDate: z.string().optional(),
    projectId: projectId ? z.string().optional() : z.string().min(1, "Project is required"),
  })

  // @ts-ignore - zod type inference with conditional is tricky, simpler to cast
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: "medium",
      projectId: projectId || (projects.length > 0 ? projects[0].id : "")
    }
  })

  // Register Select manually
  React.useEffect(() => {
    register("priority")
    if (!projectId) register("projectId")
  }, [register, projectId])

  const onSubmit = async (data: FormValues) => {
    try {
      const finalProjectId = projectId || data.projectId
      
      if (!finalProjectId) {
         toast.error("Project is required")
         return
      }

      const result = await createTask({
        projectId: finalProjectId,
        title: data.title,
        priority: data.priority,
        dueDate: data.dueDate || undefined,
      })
      if (result.success) {
        toast.success("Task created")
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
             <Plus className="w-4 h-4 mr-2" /> Add Task
           </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>New Task</DialogTitle>
          <DialogDescription>
            Add a new task to your list.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} className="border-2 border-black" />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          {!projectId && (
             <div className="space-y-2">
             <Label htmlFor="projectId">Project</Label>
             <Select onValueChange={(v) => setValue("projectId", v)} defaultValue={projects.length > 0 ? projects[0].id : undefined}>
                 <SelectTrigger className="border-2 border-black">
                     <SelectValue placeholder="Select project" />
                 </SelectTrigger>
                 <SelectContent>
                     {projects.map(p => (
                         <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                     ))}
                 </SelectContent>
             </Select>
             {errors.projectId && <p className="text-sm text-red-500">{errors.projectId.message}</p>}
           </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select onValueChange={(v) => setValue("priority", v as any)} defaultValue="medium">
                <SelectTrigger className="border-2 border-black">
                    <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input type="date" id="dueDate" {...register("dueDate")} className="border-2 border-black" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
