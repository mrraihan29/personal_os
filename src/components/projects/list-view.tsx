"use client"

import * as React from "react"
import { Task } from "@/components/projects/task-card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Calendar, Flag } from "lucide-react"

interface ListViewProps {
  tasks: Task[]
}

export function ListView({ tasks }: ListViewProps) {
  const priorityColors = {
    high: "destructive",
    medium: "secondary",
    low: "outline"
  } as const

  const statusLabels = {
    todo: "TODO",
    in_progress: "IN PROGRESS",
    review: "REVIEW",
    done: "DONE"
  }

  return (
    <div className="border-thick border-black bg-white shadow-hard overflow-hidden">
      {/* HEADER */}
      <div className="grid grid-cols-12 gap-4 bg-black text-white p-4 font-bold text-xs uppercase tracking-wider">
        <div className="col-span-1"></div>
        <div className="col-span-5">Task</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-2">Priority</div>
        <div className="col-span-2">Due Date</div>
      </div>

      {/* ROWS */}
      {tasks.map((task, idx) => (
        <div 
          key={task.id}
          className={cn(
            "grid grid-cols-12 gap-4 p-4 border-b-2 border-black last:border-0 hover:bg-accent transition-colors items-center",
            idx % 2 === 1 && "bg-muted/30"
          )}
        >
          <div className="col-span-1 flex justify-center">
            <input 
              type="checkbox" 
              checked={task.status === "done"}
              className="w-5 h-5 border-2 border-black rounded-none accent-primary"
              readOnly
            />
          </div>
          <div className="col-span-5">
            <p className="text-[10px] font-mono text-muted-foreground">TASK-{task.id.slice(0, 4).toUpperCase()}</p>
            <p className={cn("font-bold", task.status === "done" && "line-through opacity-50")}>
              {task.title}
            </p>
          </div>
          <div className="col-span-2">
            <Badge variant="outline" className="text-[10px]">
              {statusLabels[task.status]}
            </Badge>
          </div>
          <div className="col-span-2">
            <Badge variant={priorityColors[task.priority]} className="text-[10px]">
              <Flag className="w-3 h-3 mr-1" />
              {task.priority.toUpperCase()}
            </Badge>
          </div>
          <div className="col-span-2 text-sm font-mono text-muted-foreground flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {task.dueDate || "-"}
          </div>
        </div>
      ))}
    </div>
  )
}
