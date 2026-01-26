"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface Task {
  id: string
  title: string
  dueDate: Date
  priority?: "low" | "medium" | "high" | "urgent"
  status: "todo" | "in_progress" | "review" | "done"
}

interface CalendarViewProps {
  tasks?: Task[]
  className?: string
}

// Days of the week
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

// Demo tasks
const demoTasks: Task[] = [
  {
    id: "1",
    title: "Team Standup",
    dueDate: new Date(),
    priority: "medium",
    status: "todo"
  },
  {
    id: "2",
    title: "Design Review",
    dueDate: new Date(),
    priority: "high",
    status: "in_progress"
  },
  {
    id: "3",
    title: "Code Push",
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    priority: "urgent",
    status: "todo"
  },
  {
    id: "4",
    title: "Sprint Planning",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    priority: "high",
    status: "todo"
  },
  {
    id: "5",
    title: "Client Meeting",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    priority: "high",
    status: "todo"
  },
  {
    id: "6",
    title: "Deploy to Prod",
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    priority: "urgent",
    status: "todo"
  }
]

// Get priority color
function getPriorityColor(priority?: Task["priority"]): string {
  switch (priority) {
    case "urgent":
      return "bg-danger text-white"
    case "high":
      return "bg-secondary text-black"
    case "medium":
      return "bg-primary text-black"
    default:
      return "bg-muted text-black"
  }
}

// Get days in month
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

// Get first day of month (0 = Sunday)
function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay()
}

// Check if date is today
function isToday(date: Date, day: number, month: number, year: number): boolean {
  return (
    date.getDate() === day &&
    date.getMonth() === month &&
    date.getFullYear() === year
  )
}

export function CalendarView({ tasks = demoTasks, className }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date())
  const today = new Date()
  
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  
  // Previous month days to fill
  const prevMonthDays = getDaysInMonth(year, month - 1)
  
  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }
  
  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }
  
  const goToToday = () => {
    setCurrentDate(new Date())
  }
  
  // Get tasks for a specific day
  const getTasksForDay = (day: number): Task[] => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate)
      return (
        taskDate.getDate() === day &&
        taskDate.getMonth() === month &&
        taskDate.getFullYear() === year
      )
    })
  }
  
  // Generate calendar grid (6 rows x 7 columns = 42 cells)
  const calendarDays: { day: number; isCurrentMonth: boolean }[] = []
  
  // Previous month trailing days
  for (let i = firstDay - 1; i >= 0; i--) {
    calendarDays.push({ day: prevMonthDays - i, isCurrentMonth: false })
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({ day: i, isCurrentMonth: true })
  }
  
  // Next month leading days
  const remainingDays = 42 - calendarDays.length
  for (let i = 1; i <= remainingDays; i++) {
    calendarDays.push({ day: i, isCurrentMonth: false })
  }
  
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className={cn("border-thick border-black bg-white shadow-hard", className)}>
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b-2 border-black bg-black text-white">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goToPreviousMonth}
            className="hover:bg-white/20 text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goToNextMonth}
            className="hover:bg-white/20 text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
        
        <h2 className="font-heading font-bold text-xl uppercase tracking-wide">
          {monthName}
        </h2>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={goToToday}
          className="bg-white text-black border-0 hover:bg-accent"
        >
          TODAY
        </Button>
      </div>

      {/* DAYS HEADER */}
      <div className="grid grid-cols-7 border-b-2 border-black">
        {DAYS.map(day => (
          <div 
            key={day}
            className="px-2 py-3 text-center font-heading font-bold text-xs bg-muted/50 border-r-2 border-black last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* CALENDAR GRID */}
      <div className="grid grid-cols-7">
        {calendarDays.map((cell, idx) => {
          const dayTasks = cell.isCurrentMonth ? getTasksForDay(cell.day) : []
          const isTodayCell = cell.isCurrentMonth && isToday(today, cell.day, month, year)
          
          return (
            <div
              key={idx}
              className={cn(
                "min-h-[100px] p-2 border-r-2 border-b-2 border-black last:border-r-0",
                !cell.isCurrentMonth && "bg-muted/30",
                isTodayCell && "bg-accent/30",
                (idx + 1) % 7 === 0 && "border-r-0"
              )}
            >
              {/* Day number */}
              <div className={cn(
                "inline-flex items-center justify-center w-7 h-7 mb-1 font-mono font-bold text-sm",
                isTodayCell 
                  ? "bg-danger text-white" 
                  : !cell.isCurrentMonth 
                    ? "text-muted-foreground" 
                    : "text-black"
              )}>
                {cell.day}
              </div>
              
              {/* Tasks */}
              <div className="space-y-1">
                {dayTasks.slice(0, 3).map(task => (
                  <div
                    key={task.id}
                    className={cn(
                      "text-xs px-1.5 py-0.5 truncate border border-black font-medium",
                      getPriorityColor(task.priority)
                    )}
                    title={task.title}
                  >
                    {task.title}
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <div className="text-xs text-muted-foreground font-mono">
                    +{dayTasks.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* LEGEND */}
      <div className="flex items-center gap-4 px-4 py-3 border-t-2 border-black bg-muted/20">
        <span className="text-xs font-bold uppercase">Priority:</span>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-muted border border-black" />
          <span className="text-xs">Low</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-primary border border-black" />
          <span className="text-xs">Medium</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-secondary border border-black" />
          <span className="text-xs">High</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-danger border border-black" />
          <span className="text-xs">Urgent</span>
        </div>
      </div>
    </div>
  )
}
