import { AppShell } from "@/components/layout/shell"
import { KanbanView } from "@/components/projects/kanban-view"
import { Button } from "@/components/ui/button"
import { ArrowLeft, LayoutGrid, List, GanttChart, Settings } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getProject } from "@/modules/projects/queries"
import { CreateTaskDialog } from "@/components/projects/create-task-dialog"

interface ProjectDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProjectDetailPage(props: ProjectDetailPageProps) {
  const params = await props.params;
  const project = await getProject(params.id)

  if (!project) {
    notFound()
  }

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/projects">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold tracking-tight">
              {project.name}
            </h1>
            <div className="flex items-center gap-3 text-muted-foreground font-mono text-sm">
                <span className="w-3 h-3 rounded-full border border-black" style={{ backgroundColor: project.color || "#000000" }} />
                <span>{project.statuses.reduce((acc, s) => acc + s.tasks.length, 0)} Tasks</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
            {/* Project Settings (Delete/Archive) */}
            <Button variant="ghost" size="icon">
                <Settings className="w-5 h-5" />
            </Button>

            {/* View Switcher could go here */}
            
            <CreateTaskDialog projectId={project.id} />
        </div>
      </div>

      {/* KANBAN */}
      <KanbanView 
        statuses={project.statuses.map(s => ({
            ...s,
            color: s.color || "#000000",
            tasks: s.tasks.map(t => ({
                ...t,
                priority: t.priority as any, // Cast DB enum to UI enum if needed
                due_date: t.due_date
            }))
        }))} 
        projectId={project.id} 
      />
    </AppShell>
  )
}
