"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Circle } from "lucide-react"
import { cn } from "@/lib/utils"

interface Task {
    id: string
    title: string
    priority: "high" | "medium" | "low" | "none" | null
    is_completed: boolean
    // ... other fields
}

interface TasksWidgetProps {
    tasks: Task[]
    children?: React.ReactNode // For the "Add Task" button (CreateTaskDialog)
}

export function TasksWidget({ tasks, children }: TasksWidgetProps) {
  return (
    <Card className="h-full border-thick border-black shadow-hard">
      <CardHeader className="flex flex-row items-center justify-between border-b-thick border-black p-4 bg-muted/20">
        <CardTitle className="font-heading text-lg">TODAY'S FOCUS</CardTitle>
        <div className="flex items-center gap-2">
           <Badge variant="outline" className="border-black">{tasks.length} Pending</Badge>
           {children}
        </div>
      </CardHeader>
      <CardContent className="space-y-0 p-0 overflow-y-auto max-h-[300px]">
        {tasks.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground font-mono text-xs">
                NO TASKS FOR TODAY
            </div>
        ) : (
            tasks.map((task) => (
            <div 
                key={task.id} 
                className={cn(
                "flex items-center gap-3 p-3 border-b border-black last:border-0 hover:bg-muted/50 transition-colors group",
                task.is_completed && "bg-muted opacity-50"
                )}
            >
                <span className={cn("flex-1 font-medium text-sm", task.is_completed && "line-through")}>
                {task.title}
                </span>
                <Badge 
                variant={task.priority === "high" ? "destructive" : task.priority === "medium" ? "secondary" : "outline"}
                className="text-[10px] px-1 py-0 h-5"
                >
                {task.priority || "none"}
                </Badge>
            </div>
            ))
        )}
      </CardContent>
    </Card>
  )
}
