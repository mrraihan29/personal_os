"use client"

import { TaskActions } from "./task-actions"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Calendar, Flag } from "lucide-react"

export interface Task {
  id: string
  title: string
  status: "todo" | "in_progress" | "review" | "done"
  priority: "high" | "medium" | "low"
  dueDate?: string
  labels?: string[]
  project_id?: string // Added optional project_id
}

interface TaskCardProps {
  task: Task
  isDragging?: boolean
  className?: string
  projectId?: string // Optional context if task doesn't have it
}

export function TaskCard({ task, isDragging, className, projectId }: TaskCardProps) {
  const priorityColors = {
    high: "destructive",
    medium: "secondary", 
    low: "outline"
  } as const

  return (
    <div 
      className={cn(
        "bg-white p-4 border-thick border-black shadow-hard cursor-grab active:cursor-grabbing transition-all duration-150 group relative",
        isDragging && "rotate-3 shadow-[8px_8px_0px_0px_#000] ring-2 ring-accent scale-105",
        !isDragging && "hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000]",
        task.status === "done" && "opacity-60 bg-muted",
        className
      )}
    >
      {/* ACTIONS */}
      {/* We stop propagation on the button itself in the component, but placing it absolute top-right works best */}
      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
         <TaskActions taskId={task.id} projectId={task.project_id || projectId || ""} />
      </div>



      {/* TASK ID */}
      <p className="text-[10px] font-mono text-muted-foreground mb-1">
        TASK-{task.id.slice(0, 4).toUpperCase()}
      </p>

      {/* TITLE */}
      <h4 className={cn(
        "font-bold text-sm mb-3",
        task.status === "done" && "line-through"
      )}>
        {task.title}
      </h4>

      {/* META ROW */}
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={priorityColors[task.priority]} className="text-[10px] px-1.5 py-0 border-2 border-black font-bold shadow-[2px_2px_0px_0px_#000]">
          <Flag className="w-3 h-3 mr-1" />
          {task.priority.toUpperCase()}
        </Badge>

        {task.dueDate && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
            <Calendar className="w-3 h-3" />
            {task.dueDate}
          </div>
        )}

        {task.labels?.map((label) => (
          <Badge key={label} variant="outline" className="text-[10px] px-1.5 py-0 border-0 bg-muted text-muted-foreground font-medium">
            {label}
          </Badge>
        ))}
      </div>
    </div>
  )
}
