"use client"

import * as React from "react"
import { 
    format, 
    startOfMonth, 
    endOfMonth, 
    eachDayOfInterval, 
    isSameDay, 
    addMonths, 
    subMonths, 
    differenceInDays,
    startOfDay,
    isAfter,
    isBefore
} from "date-fns"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
// import { TaskSheet } from "./task-sheet" // We rely on URL param to open sheet, so we just link or push params

interface TimelineViewProps {
  tasks: {
    id: string
    title: string
    status: {
      id: string
      name: string
      color: string
    }
    priority: "urgent" | "high" | "medium" | "low" | "none"
    due_date: string | null
    created_at: Date
  }[]
}

export function TimelineView({ tasks }: TimelineViewProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date())

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  })

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const handleToday = () => setCurrentMonth(new Date())

  // Filter tasks relevant to this month (overlap)
  // Or just show all and let them overflow/clip?
  // Use filter to keep DOM light
  const visibleTasks = React.useMemo(() => {
    return tasks.filter(task => {
        const start = task.created_at ? new Date(task.created_at) : new Date()
        const end = task.due_date ? new Date(task.due_date) : start
        
        // Check overlap
        return (isBefore(start, monthEnd) && isAfter(end, monthStart)) || 
               isSameDay(start, monthStart) || isSameDay(end, monthEnd) 
               || (isBefore(start, monthStart) && isAfter(end, monthEnd)) // spans entire month
    })
  }, [tasks, monthStart, monthEnd])

  const getGridPosition = (task: typeof tasks[0]) => {
      const taskStart = task.created_at ? startOfDay(new Date(task.created_at)) : startOfDay(new Date())
      let taskEnd = task.due_date ? startOfDay(new Date(task.due_date)) : taskStart
      
      // Ensure end >= start
      if (isBefore(taskEnd, taskStart)) taskEnd = taskStart

      // Clip to current month
      let effectiveStart = isBefore(taskStart, monthStart) ? monthStart : taskStart
      let effectiveEnd = isAfter(taskEnd, monthEnd) ? monthEnd : taskEnd

      const startOffset = differenceInDays(effectiveStart, monthStart) + 2 // +1 for 1-based index, +1 for sidebar col
      const duration = differenceInDays(effectiveEnd, effectiveStart) + 1

      return {
          gridColumnStart: startOffset,
          gridColumnEnd: `span ${duration}`
      }
  }

  return (
    <div className="flex flex-col h-full bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b-2 border-black bg-neutral-50">
            <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                <h2 className="text-xl font-bold font-heading uppercase tracking-tight">
                    {format(currentMonth, "MMMM yyyy")}
                </h2>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleToday} className="border-black font-bold text-xs uppercase hover:bg-neutral-200">Today</Button>
                <div className="flex rounded-md border-2 border-black overflow-hidden bg-white shadow-sm">
                    <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="h-8 w-8 rounded-none hover:bg-neutral-100 border-r border-black">
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleNextMonth} className="h-8 w-8 rounded-none hover:bg-neutral-100">
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>

        {/* Grid Scroll Area */}
        <ScrollArea className="flex-1 w-full bg-white">
            <div className="min-w-[800px] p-4">
                <div 
                    className="grid gap-y-2 gap-x-0"
                    style={{
                        gridTemplateColumns: `200px repeat(${days.length}, minmax(40px, 1fr))`
                    }}
                >
                    {/* Header Row */}
                    <div className="col-start-1 sticky left-0 z-20 bg-white p-2 font-bold uppercase text-xs border-r-2 border-black flex items-center shadow-[4px_0_4px_-2px_rgba(0,0,0,0.1)]">
                        Task Name
                    </div>
                    {days.map((day, i) => (
                        <div key={day.toISOString()} className={cn(
                            "flex flex-col items-center justify-center p-2 border-b-2 border-black text-center text-xs font-mono",
                            isSameDay(day, new Date()) ? "bg-yellow-100" : i % 2 === 0 ? "bg-neutral-50" : "bg-white"
                        )}>
                            <span className="font-bold">{format(day, "d")}</span>
                            <span className="text-[10px] text-muted-foreground uppercase">{format(day, "EEE")}</span>
                        </div>
                    ))}

                    {/* Task Rows */}
                     {visibleTasks.length === 0 ? (
                        <div className="col-span-full py-12 text-center text-muted-foreground italic">
                            No tasks for this period
                        </div>
                    ) : (
                        visibleTasks.map((task) => {
                             const { gridColumnStart, gridColumnEnd } = getGridPosition(task)
                             
                             return (
                                <React.Fragment key={task.id}>
                                    {/* Task Name (Sticky Sidebar) */}
                                    <div className="col-start-1 sticky left-0 z-10 bg-white border-r-2 border-neutral-200 p-2 text-sm font-medium truncate flex items-center h-10 hover:bg-neutral-50 transition-colors shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                        <div className="w-2 h-2 rounded-full mr-2 shrink-0" style={{ backgroundColor: task.status.color }} />
                                        <span className="truncate">{task.title}</span>
                                    </div>

                                    {/* Grid Cells Background for this row (Optional, maybe too heavy DOM) */}
                                    {/* Instead we rely on the gap or just placement */}
                                    
                                    {/* Task Bar */}
                                    <div 
                                        className="relative h-10 flex items-center px-1"
                                        style={{ gridColumnStart, gridColumnEnd }}
                                    >
                                        <a href={`?taskId=${task.id}`} className="block w-full">
                                            <div 
                                                className="h-6 rounded-md border border-neutral-800 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center px-2 relative group overflow-hidden"
                                                style={{ backgroundColor: task.status.color }}
                                            >
                                                 {/* Striped pattern overlay for better contrast if color is dark/light? */}
                                                 <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,transparent_25%,#000_25%,#000_50%,transparent_50%,transparent_75%,#000_75%,#000_100%)] bg-[length:10px_10px]" />
                                                 
                                                <span className="text-[10px] font-bold text-black truncate relative z-10 mix-blend-hard-light">
                                                    {task.title}
                                                </span>
                                            </div>
                                        </a>
                                    </div>
                                    
                                    {/* Gap/Empty cells are automatic in CSS Grid */}
                                </React.Fragment>
                             )
                        })
                    )}
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </div>
  )
}
