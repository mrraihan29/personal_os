"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface Task {
  id: string
  title: string
  startDate: Date
  endDate: Date
  status: "todo" | "in_progress" | "review" | "done"
  priority?: "low" | "medium" | "high" | "urgent"
}

interface GanttViewProps {
  tasks?: Task[]
  startDate?: Date
  endDate?: Date
  className?: string
}

// Generate array of dates between start and end
function generateDateRange(start: Date, end: Date): Date[] {
  const dates: Date[] = []
  const current = new Date(start)
  while (current <= end) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }
  return dates
}

// Format date for display
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Check if a date is today
function isToday(date: Date): boolean {
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

// Get position and width percentage for a task bar
function getTaskBarStyle(task: Task, dates: Date[]): { left: string; width: string } | null {
  if (dates.length === 0) return null
  
  const rangeStart = dates[0].getTime()
  const rangeEnd = dates[dates.length - 1].getTime()
  const totalDuration = rangeEnd - rangeStart
  
  const taskStart = Math.max(task.startDate.getTime(), rangeStart)
  const taskEnd = Math.min(task.endDate.getTime(), rangeEnd)
  
  if (taskEnd < rangeStart || taskStart > rangeEnd) return null
  
  const left = ((taskStart - rangeStart) / totalDuration) * 100
  const width = ((taskEnd - taskStart) / totalDuration) * 100
  
  return {
    left: `${left}%`,
    width: `${Math.max(width, 3)}%`, // Minimum 3% width for visibility
  }
}

// Get bar color based on status
function getStatusColor(status: Task["status"]): string {
  switch (status) {
    case "done":
      return "bg-black"
    case "in_progress":
      return "bg-primary"
    case "review":
      return "bg-secondary"
    default:
      return "bg-muted"
  }
}

// Demo tasks
const demoTasks: Task[] = [
  {
    id: "1",
    title: "Design System Setup",
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: "done",
    priority: "high"
  },
  {
    id: "2",
    title: "Implement Kanban View",
    startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    status: "in_progress",
    priority: "high"
  },
  {
    id: "3",
    title: "Finance Module",
    startDate: new Date(Date.now()),
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    status: "in_progress",
    priority: "medium"
  },
  {
    id: "4",
    title: "Testing & QA",
    startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    status: "todo",
    priority: "medium"
  },
  {
    id: "5",
    title: "Documentation",
    startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    status: "todo",
    priority: "low"
  },
]

export function GanttView({ 
  tasks = demoTasks, 
  startDate,
  endDate,
  className 
}: GanttViewProps) {
  // Calculate date range
  const rangeStart = startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const rangeEnd = endDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  const dates = generateDateRange(rangeStart, rangeEnd)
  
  // Find today's index for the red line
  const todayIndex = dates.findIndex(d => isToday(d))
  const todayPosition = todayIndex >= 0 ? (todayIndex / dates.length) * 100 : -1

  return (
    <div className={cn("border-thick border-black bg-white shadow-hard", className)}>
      {/* HEADER: DATE COLUMNS */}
      <div className="flex border-b-2 border-black overflow-x-auto">
        {/* Task name column header */}
        <div className="w-48 min-w-48 flex-shrink-0 px-4 py-3 bg-black text-white font-heading font-bold text-sm border-r-2 border-black">
          TASK NAME
        </div>
        
        {/* Date columns */}
        <div className="flex-1 flex min-w-0">
          {dates.map((date, idx) => (
            <div 
              key={idx}
              className={cn(
                "flex-1 min-w-[60px] px-2 py-3 text-center text-xs font-mono border-r border-black/20 last:border-r-0",
                isToday(date) 
                  ? "bg-danger text-white font-bold" 
                  : "bg-muted/30"
              )}
            >
              {formatDate(date)}
            </div>
          ))}
        </div>
      </div>

      {/* BODY: TASK ROWS */}
      <div className="relative">
        {/* Today vertical line */}
        {todayPosition >= 0 && (
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-danger z-10"
            style={{ left: `calc(192px + ${todayPosition}% * (100% - 192px) / 100)` }}
          />
        )}
        
        {tasks.map((task, taskIdx) => {
          const barStyle = getTaskBarStyle(task, dates)
          
          return (
            <div 
              key={task.id}
              className={cn(
                "flex border-b-2 border-black last:border-b-0",
                taskIdx % 2 === 1 && "bg-muted/10"
              )}
            >
              {/* Task name cell */}
              <div className="w-48 min-w-48 flex-shrink-0 px-4 py-4 border-r-2 border-black">
                <div className="font-bold text-sm truncate">{task.title}</div>
                <div className="flex gap-1 mt-1">
                  <Badge variant={task.status === "done" ? "default" : "outline"} className="text-xs">
                    {task.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              {/* Timeline cell with bar */}
              <div className="flex-1 relative min-h-[60px]">
                {/* Grid lines */}
                <div className="absolute inset-0 flex">
                  {dates.map((_, idx) => (
                    <div 
                      key={idx} 
                      className="flex-1 border-r border-black/10 last:border-r-0"
                    />
                  ))}
                </div>
                
                {/* Task bar */}
                {barStyle && (
                  <div 
                    className={cn(
                      "absolute top-1/2 -translate-y-1/2 h-8 border-2 border-black flex items-center px-2",
                      getStatusColor(task.status)
                    )}
                    style={{ left: barStyle.left, width: barStyle.width }}
                  >
                    <span className={cn(
                      "text-xs font-bold truncate",
                      task.status === "done" || task.status === "in_progress" 
                        ? "text-white" 
                        : "text-black"
                    )}>
                      {task.title}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* LEGEND */}
      <div className="flex items-center gap-4 px-4 py-3 border-t-2 border-black bg-muted/20">
        <span className="text-xs font-bold uppercase">Legend:</span>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-muted border-2 border-black" />
          <span className="text-xs">Todo</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-primary border-2 border-black" />
          <span className="text-xs">In Progress</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-secondary border-2 border-black" />
          <span className="text-xs">Review</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-black border-2 border-black" />
          <span className="text-xs">Done</span>
        </div>
        <div className="flex items-center gap-1 ml-4">
          <div className="w-4 h-1 bg-danger" />
          <span className="text-xs">Today</span>
        </div>
      </div>
    </div>
  )
}
