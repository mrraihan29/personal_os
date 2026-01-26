"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Circle } from "lucide-react"
import { cn } from "@/lib/utils"

const MOCK_TASKS = [
  { id: 1, title: "Fix Login Bug on Auth Module", priority: "High", completed: false },
  { id: 2, title: "Draft Phase 3 Design Specs", priority: "Med", completed: false },
  { id: 3, title: "Review Pull Request #42", priority: "Low", completed: false },
  { id: 4, title: "Deploy to Staging Server", priority: "High", completed: true },
]

export function TasksWidget() {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>TODAY'S FOCUS</CardTitle>
        <Badge variant="outline">4 Pending</Badge>
      </CardHeader>
      <CardContent className="space-y-1 p-0">
        {MOCK_TASKS.map((task, i) => (
          <div 
            key={task.id} 
            className={cn(
              "flex items-center gap-3 p-3 border-b-2 border-black last:border-0 hover:bg-muted/50 transition-colors cursor-pointer group",
              task.completed && "bg-muted opacity-50"
            )}
          >
            <button className="text-muted-foreground group-hover:text-primary transition-colors">
              {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
            </button>
            <span className={cn("flex-1 font-medium", task.completed && "line-through")}>
              {task.title}
            </span>
            <Badge 
              variant={task.priority === "High" ? "destructive" : task.priority === "Med" ? "secondary" : "outline"}
              className="text-[10px] px-1 py-0 h-5"
            >
              {task.priority}
            </Badge>
          </div>
        ))}
        <div className="p-2 text-center">
           <button className="text-xs font-bold hover:underline">View All Tasks</button>
        </div>
      </CardContent>
    </Card>
  )
}
