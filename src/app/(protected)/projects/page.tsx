import { AppShell } from "@/components/layout/shell"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { getProjects } from "@/modules/projects/queries"
import { ProjectCard } from "@/components/projects/project-card"
import { CreateProjectDialog } from "@/components/projects/create-project-dialog"

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">PROJECTS</h1>
          <p className="text-muted-foreground font-mono text-sm">
            Manage your workspaces and tasks.
          </p>
        </div>
        <CreateProjectDialog />
      </div>

      {/* PROJECT GRID */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] border-2 border-dashed border-black/20 rounded-lg">
          <div className="p-4 bg-muted mb-4 rounded-full">
            <Folder className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-bold text-lg mb-2">No Projects Yet</h3>
          <p className="text-muted-foreground mb-6 text-center max-w-sm">
             Create your first project to start tracking tasks and managing your workflow.
          </p>
          <CreateProjectDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard 
              key={project.id} 
              project={{
                id: project.id,
                name: project.name,
                description: project.description,
                color: project.color,
                updatedAt: project.updated_at
              }} 
            />
          ))}
        </div>
      )}
    </AppShell>
  )
}

function Folder(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
    </svg>
  )
}
