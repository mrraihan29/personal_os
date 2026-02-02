import { KanbanSkeleton } from "@/components/projects/kanban-skeleton"

export default function ProjectLoading() {
  // We default to Kanban skeleton as it's the default view usually
  return (
      <div className="h-full flex flex-col p-6 space-y-6">
          <div className="flex items-center justify-between">
              <div className="h-8 w-64 bg-muted animate-pulse rounded-md" />
              <div className="h-9 w-48 bg-muted animate-pulse rounded-md" />
          </div>
          <KanbanSkeleton />
      </div>
  )
}
