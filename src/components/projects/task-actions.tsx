"use client"

import * as React from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Trash2, Pencil } from "lucide-react"
import { deleteTask } from "@/modules/projects/actions"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface TaskActionsProps {
  taskId: string
  projectId: string // To revalidate
}

export function TaskActions({ taskId, projectId }: TaskActionsProps) {
  const router = useRouter()

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const result = await deleteTask(taskId)
      if (result.success) {
        toast.success("Task deleted")
        // No manual refresh needed usually if server action revalidates, 
        // but router.refresh() ensures UI sync if needed
        // router.refresh() 
      } else {
        toast.error(result.error)
      }
    } catch (error) {
        // eslint-disable-next-line
      console.error(error)
      toast.error("Failed to delete task")
    }
  }

  const handleEdit = (e: React.MouseEvent) => {
      e.stopPropagation()
      toast.info("Edit Task coming soon!") 
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-6 w-6 p-0 hover:bg-muted" onPointerDown={(e) => e.stopPropagation()}>
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[160px] border-2 border-black">
        <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
            <Pencil className="mr-2 h-3.5 w-3.5" />
            Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
