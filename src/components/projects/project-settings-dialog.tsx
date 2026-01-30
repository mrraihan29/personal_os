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
import { updateProject, deleteProject } from "@/modules/projects/actions"
import { toast } from "sonner"
import { Settings, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  color: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface ProjectSettingsDialogProps {
  project: {
    id: string
    name: string
    color: string | null
  }
}

export function ProjectSettingsDialog({ project }: ProjectSettingsDialogProps) {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: project.name,
      color: project.color || "#000000",
    }
  })

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await updateProject(project.id, {
        name: data.name,
        color: data.color || null,
      })
      
      if (result.success) {
        toast.success("Project updated")
        setOpen(false)
        router.refresh()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
       // eslint-disable-next-line
      console.error(error)
      toast.error("Something went wrong")
    }
  }

  const handleDelete = async () => {
      try {
          const result = await deleteProject(project.id)
          if (result.success) {
              toast.success("Project deleted")
              setOpen(false)
              router.push("/projects")
          } else {
              toast.error(result.error)
          }
      } catch (error) {
          // eslint-disable-next-line
          console.error(error)
          toast.error("Failed to delete project")
      }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
             <Settings className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-thick border-black shadow-hard bg-white">
        <DialogHeader>
          <DialogTitle>Project Settings</DialogTitle>
          <DialogDescription>
            Manage your project details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input id="name" {...register("name")} className="border-2 border-black" />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <div className="flex items-center gap-2">
                <Input 
                    id="color" 
                    type="color" 
                    {...register("color")} 
                    className="w-12 h-12 p-1 border-2 border-black cursor-pointer" 
                />
                <span className="text-xs text-muted-foreground">Pick a color for the badge</span>
            </div>
          </div>

          <DialogFooter className="flex items-center justify-between sm:justify-between w-full">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" size="sm" className="bg-red-500 hover:bg-red-600 border-2 border-black text-white">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-white border-thick border-black shadow-hard">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the project 
                            <span className="font-bold text-black"> {project.name} </span>
                            and all of its tasks.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="border-2 border-black">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600 text-white border-2 border-black">
                            Delete Project
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Button type="submit" disabled={isSubmitting} className="border-2 border-black">
                {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
