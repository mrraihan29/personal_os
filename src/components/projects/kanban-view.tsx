"use client"

import * as React from "react"
import { TaskCard } from "@/components/projects/task-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StatusWithTasks } from "@/modules/projects/queries" // We'll need to export this or define it
import { CreateTaskDialog } from "./create-task-dialog"

// We need to define this here if we can't import types from server queries easily in client components
// But usually we can import interfaces.
// Let's assume we can import or redefine.
interface Task {
    id: string
    title: string
    priority: "high" | "medium" | "low" | "none" | null
    due_date: string | null
    status_id: string
    [key: string]: any
}

interface Status {
    id: string
    name: string
    color: string
    tasks: Task[]
}

interface KanbanViewProps {
  statuses: Status[]
  projectId: string
}

export function KanbanView({ statuses, projectId }: KanbanViewProps) {
  return (
    <div className="flex gap-6 overflow-x-auto pb-6 min-h-[500px]">
      {statuses.map((col) => {
        return (
          <div 
            key={col.id} 
            className="min-w-[300px] w-[300px] flex-shrink-0 bg-muted/30 border-r-2 border-dashed border-black p-4"
          >
            {/* COLUMN HEADER */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border border-black" style={{ backgroundColor: col.color }} />
                {col.name}
                <span className="bg-black text-white text-[10px] px-2 py-0.5 font-mono">
                  {col.tasks.length}
                </span>
              </h3>
              {/* Add Task to specific column could go here later */}
            </div>

            {/* TASK LIST */}
            <div className="space-y-3 min-h-[200px]">
              {col.tasks.length === 0 ? (
                <div className="h-[100px] border-2 border-dashed border-black/20 flex items-center justify-center text-muted-foreground text-xs font-mono">
                  NO TASKS
                </div>
              ) : (
                col.tasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={{
                        id: task.id,
                        title: task.title,
                        status: "todo", // Todo: map status properly if needed by card styling
                        priority: (task.priority as any) || "medium",
                        dueDate: task.due_date || undefined
                    }} 
                    // We might need to pass labels if available
                  />
                ))
              )}
            </div>
          </div>
        )
      })}
      
      {/* Add Column Button could go here */}
    </div>
  )
}
