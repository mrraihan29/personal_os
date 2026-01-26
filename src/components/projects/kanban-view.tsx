"use client"

import * as React from "react"
import { TaskCard, Task } from "@/components/projects/task-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

// Column definition
interface Column {
  id: string
  title: string
  status: Task["status"]
}

const COLUMNS: Column[] = [
  { id: "col-todo", title: "TODO", status: "todo" },
  { id: "col-wip", title: "IN PROGRESS", status: "in_progress" },
  { id: "col-review", title: "REVIEW", status: "review" },
  { id: "col-done", title: "DONE", status: "done" },
]

interface KanbanViewProps {
  tasks: Task[]
}

export function KanbanView({ tasks }: KanbanViewProps) {
  // Group tasks by status
  const getTasksByStatus = (status: Task["status"]) => 
    tasks.filter(t => t.status === status)

  return (
    <div className="flex gap-6 overflow-x-auto pb-6 min-h-[500px]">
      {COLUMNS.map((col) => {
        const columnTasks = getTasksByStatus(col.status)
        return (
          <div 
            key={col.id} 
            className="min-w-[300px] w-[300px] flex-shrink-0 bg-muted/30 border-r-2 border-dashed border-black p-4"
          >
            {/* COLUMN HEADER */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                {col.title}
                <span className="bg-black text-white text-[10px] px-2 py-0.5 font-mono">
                  {columnTasks.length}
                </span>
              </h3>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* TASK LIST */}
            <div className="space-y-3 min-h-[200px]">
              {columnTasks.length === 0 ? (
                <div className="h-[100px] border-2 border-dashed border-black/20 flex items-center justify-center text-muted-foreground text-xs font-mono">
                  DROP HERE
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
