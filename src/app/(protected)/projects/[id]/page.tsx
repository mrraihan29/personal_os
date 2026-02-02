import { KanbanView } from "@/components/projects/kanban-view"
import { ListView } from "@/components/projects/list-view"
import { ViewSwitcher } from "@/components/projects/view-switcher"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { getProject } from "@/modules/projects/queries"
import { CreateTaskDialog } from "@/components/projects/create-task-dialog"
import { ProjectSettingsDialog } from "@/components/projects/project-settings-dialog"
import { TaskSheet } from "@/components/projects/task-sheet"
import { TimelineView } from "@/components/projects/timeline-view"
import { FilterBar } from "@/components/projects/filter-bar"

interface ProjectDetailPageProps {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<{
    view?: string
  }>
}

export default async function ProjectDetailPage(props: ProjectDetailPageProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  
  const project = await getProject(params.id)

  if (!project) {
    notFound()
  }

  const currentView = (searchParams.view as "board" | "list" | "timeline") || "board"

  // Flatten tasks for List View
  const allTasks = project.statuses.flatMap(status => 
    status.tasks.map(task => ({
      id: task.id,
      title: task.title,
      status: { id: status.id, name: status.name, color: status.color || "#000000" },
      priority: task.priority as any,
      due_date: task.due_date ? new Date(task.due_date).toISOString() : null,
      created_at: task.created_at ? new Date(task.created_at).toISOString() : new Date().toISOString(),
      labels: task.labels
    }))
  )

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* HEADER */}
      <div className="flex items-center justify-between shrink-0">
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
                <span>{allTasks.length} Tasks</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
             {/* View Switcher */}
             <ViewSwitcher 
                view={currentView} 
            />

            {/* Project Settings */}
            <ProjectSettingsDialog project={project} />
            
            <CreateTaskDialog projectId={project.id} />
        </div>
      </div>

       {/* FILTERS */}
       <FilterBar 
          labels={project.labels}
          statuses={project.statuses.map(s => ({ id: s.id, name: s.name, color: s.color || "#000000" }))}
      />

      {/* CONTENT */}
      <div className="flex-1 min-h-0">
        {currentView === "board" && (
            <KanbanView 
                statuses={project.statuses.map(s => ({
                    ...s,
                    color: s.color || "#000000",
                    tasks: s.tasks.map(t => ({
                        ...t,
                        priority: t.priority as any,
                        due_date: t.due_date,
                        labels: t.labels
                    }))
                }))} 
                projectId={project.id} 
            />
        )}

        {currentView === "list" && (
            <ListView 
              tasks={allTasks} 
              statuses={project.statuses.map(s => ({
                  id: s.id,
                  name: s.name,
                  color: s.color || "#000000"
              }))}
            />
        )}

        {currentView === "timeline" && (
            <TimelineView tasks={allTasks.map(t => ({
                ...t,
                created_at: new Date(t.created_at), // Convert back to Date for logic
                due_date: t.due_date // string or null
            }))} />
        )}
      </div>
      <TaskSheet />
    </div>
  )
}
