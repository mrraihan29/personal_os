"use client"

import * as React from "react"
import { AppShell } from "@/components/layout/shell"
import { KanbanView } from "@/components/projects/kanban-view"
import { ListView } from "@/components/projects/list-view"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Task } from "@/components/projects/task-card"
import { Plus, LayoutGrid, List, GanttChart, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

// Mock Data
const MOCK_TASKS: Task[] = [
  { id: "t001", title: "Fix Login Bug on Auth Module", status: "todo", priority: "high", dueDate: "27 Jan", labels: ["Bug"] },
  { id: "t002", title: "Draft Phase 3 Design Specs", status: "in_progress", priority: "medium", dueDate: "28 Jan", labels: ["Doc"] },
  { id: "t003", title: "Write Unit Tests for Finance", status: "todo", priority: "low", dueDate: "30 Jan" },
  { id: "t004", title: "Review Pull Request #42", status: "review", priority: "medium", dueDate: "27 Jan" },
  { id: "t005", title: "Deploy v1 to Staging", status: "done", priority: "high", dueDate: "25 Jan" },
  { id: "t006", title: "Setup CI/CD Pipeline", status: "done", priority: "medium", dueDate: "24 Jan" },
]

type ViewMode = "kanban" | "list" | "gantt"

export default function ProjectsPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>("kanban")

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold tracking-tight">
              WEBSITE REDESIGN
            </h1>
            <p className="text-muted-foreground font-mono text-sm">
              PROJECT-001 • 6 Tasks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* VIEW SWITCHER */}
          <div className="flex border-thick border-black bg-white">
            <button 
              onClick={() => setViewMode("kanban")}
              className={cn(
                "px-3 py-2 border-r-2 border-black flex items-center gap-1 text-xs font-bold",
                viewMode === "kanban" ? "bg-primary" : "hover:bg-muted"
              )}
            >
              <LayoutGrid className="w-4 h-4" /> KANBAN
            </button>
            <button 
              onClick={() => setViewMode("list")}
              className={cn(
                "px-3 py-2 border-r-2 border-black flex items-center gap-1 text-xs font-bold",
                viewMode === "list" ? "bg-primary" : "hover:bg-muted"
              )}
            >
              <List className="w-4 h-4" /> LIST
            </button>
            <button 
              onClick={() => setViewMode("gantt")}
              className={cn(
                "px-3 py-2 flex items-center gap-1 text-xs font-bold",
                viewMode === "gantt" ? "bg-primary" : "hover:bg-muted"
              )}
            >
              <GanttChart className="w-4 h-4" /> GANTT
            </button>
          </div>

          <Button>
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </div>
      </div>

      {/* VIEW CONTENT */}
      {viewMode === "kanban" && <KanbanView tasks={MOCK_TASKS} />}
      {viewMode === "list" && <ListView tasks={MOCK_TASKS} />}
      {viewMode === "gantt" && (
        <Card className="p-8 flex items-center justify-center min-h-[400px] border-dashed">
          <div className="text-center text-muted-foreground">
            <GanttChart className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="font-mono text-sm">GANTT VIEW</p>
            <p className="text-xs">Coming Soon</p>
          </div>
        </Card>
      )}
    </AppShell>
  )
}
