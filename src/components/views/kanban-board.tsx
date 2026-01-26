"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Plus, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"

// Types
export interface Task {
  id: string
  content: string
}

export interface Column {
  id: string
  title: string
  tasks: Task[]
}

interface KanbanBoardProps {
  initialData: Column[]
  onDataChange?: (columns: Column[]) => void
}

// Demo data
const defaultColumns: Column[] = [
  {
    id: "todo",
    title: "TODO",
    tasks: [
      { id: "1", content: "Design login page" },
      { id: "2", content: "Setup database schema" },
      { id: "3", content: "Write API documentation" },
    ]
  },
  {
    id: "in_progress",
    title: "IN PROGRESS",
    tasks: [
      { id: "4", content: "Implement authentication" },
    ]
  },
  {
    id: "review",
    title: "REVIEW",
    tasks: [
      { id: "5", content: "Code review PR #42" },
    ]
  },
  {
    id: "done",
    title: "DONE",
    tasks: [
      { id: "6", content: "Project setup" },
      { id: "7", content: "Environment configuration" },
    ]
  },
]

export function KanbanBoard({ initialData = defaultColumns, onDataChange }: KanbanBoardProps) {
  const [columns, setColumns] = React.useState<Column[]>(initialData)
  const [draggedTask, setDraggedTask] = React.useState<{ task: Task; columnId: string } | null>(null)
  const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(null)

  // Handle drag start
  const handleDragStart = (e: React.DragEvent, task: Task, columnId: string) => {
    setDraggedTask({ task, columnId })
    e.dataTransfer.effectAllowed = "move"
    // Add visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.5"
    }
  }

  // Handle drag end
  const handleDragEnd = (e: React.DragEvent) => {
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1"
    }
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  // Handle drag over column
  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverColumn(columnId)
  }

  // Handle drag leave
  const handleDragLeave = () => {
    setDragOverColumn(null)
  }

  // Handle drop
  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault()
    
    if (!draggedTask) return
    
    const { task, columnId: sourceColumnId } = draggedTask
    
    // Don't do anything if dropping in same column
    if (sourceColumnId === targetColumnId) {
      setDraggedTask(null)
      setDragOverColumn(null)
      return
    }
    
    // Move task to new column
    const newColumns = columns.map(col => {
      if (col.id === sourceColumnId) {
        return {
          ...col,
          tasks: col.tasks.filter(t => t.id !== task.id)
        }
      }
      if (col.id === targetColumnId) {
        return {
          ...col,
          tasks: [...col.tasks, task]
        }
      }
      return col
    })
    
    setColumns(newColumns)
    onDataChange?.(newColumns)
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  return (
    <div className="flex gap-6 overflow-x-auto pb-6 min-h-[400px]">
      {columns.map((col) => (
        <div 
          key={col.id}
          onDragOver={(e) => handleDragOver(e, col.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, col.id)}
          className={cn(
            "flex-shrink-0 w-[300px] bg-muted/30 border-r-2 border-black border-dashed transition-colors",
            dragOverColumn === col.id && "bg-accent/30"
          )}
        >
          {/* Column Header */}
          <div className="p-4 border-b-2 border-black bg-white">
            <h3 className="font-heading font-bold text-lg uppercase flex justify-between items-center">
              {col.title}
              <span className="bg-black text-white text-xs px-2 py-1 font-mono">
                {col.tasks.length}
              </span>
            </h3>
          </div>
          
          {/* Tasks Container */}
          <div className="p-4 space-y-3 min-h-[200px]">
            {col.tasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task, col.id)}
                onDragEnd={handleDragEnd}
                className={cn(
                  "bg-white p-4 border-thick border-black shadow-hard cursor-grab active:cursor-grabbing font-body text-sm",
                  "hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] transition-all",
                  "active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                )}
              >
                <div className="flex items-start gap-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="flex-1">{task.content}</span>
                </div>
              </div>
            ))}
            
            {/* Drop zone indicator when empty */}
            {col.tasks.length === 0 && (
              <div className={cn(
                "border-2 border-dashed border-black/30 p-8 text-center text-muted-foreground text-sm",
                dragOverColumn === col.id && "border-primary bg-accent/20"
              )}>
                {dragOverColumn === col.id ? "Drop here" : "No tasks"}
              </div>
            )}
          </div>
          
          {/* Add Task Button */}
          <div className="p-4 pt-0">
            <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-black">
              <Plus className="w-4 h-4" />
              Add a task
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
