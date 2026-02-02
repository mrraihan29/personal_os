"use client"

import * as React from "react"
import { TaskCard } from "@/components/projects/task-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { CreateTaskDialog } from "./create-task-dialog"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { updateTaskStatus } from "@/modules/projects/actions"
import { toast } from "sonner"

// Types
interface Task {
    id: string
    title: string
    priority: "high" | "medium" | "low" | "none" | null
    due_date: string | null
    status_id: string
    labels?: { id: string; name: string; color: string | null }[]
    [key: string]: any
}

interface Status {
    id: string
    name: string
    color: string
    tasks: Task[]
}

interface KanbanViewProps {
  statuses: Status[]
  projectId: string
}

// Droppable Column
function DroppableColumn({ column, children }: { column: Status, children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  })

  return (
    <div 
      ref={setNodeRef}
      className="min-w-[300px] w-[300px] flex-shrink-0 bg-muted/30 border-r-2 border-dashed border-black p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold text-sm uppercase tracking-wide flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border border-black" style={{ backgroundColor: column.color }} />
          {column.name}
          <span className="bg-black text-white text-[10px] px-2 py-0.5 font-mono">
            {column.tasks.length}
          </span>
        </h3>
      </div>
      {children}
    </div>
  )
}

// Sortable Task Item
function SortableTaskItem({ task, projectId, onTaskClick }: { task: Task; projectId: string; onTaskClick: (id: string) => void }) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  return (
    <div 
        ref={setNodeRef} 
        style={style} 
        {...attributes} 
        {...listeners}
        onClick={() => onTaskClick(task.id)}
    >
      <TaskCard
        task={{
            id: task.id,
            title: task.title,
            status: "todo", // Visual only
            priority: (task.priority as any) || "medium",
            dueDate: task.due_date || undefined,
            project_id: projectId
        }}
      />
    </div>
  )
}

import { useRouter, useSearchParams } from "next/navigation"

export function KanbanView({ statuses: initialStatuses, projectId }: KanbanViewProps) {
  const router = useRouter()
  // Check if we are running in browser to avoid hydration mismatch with DnD
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const [columns, setColumns] = React.useState<Status[]>(initialStatuses)
  const [activeTask, setActiveTask] = React.useState<Task | null>(null)

  // Update local state when server data changes
  React.useEffect(() => {
    setColumns(initialStatuses)
  }, [initialStatuses])

  const searchParams = useSearchParams()
  const searchQuery = searchParams.get("q")?.toLowerCase() || ""
  const statusFilter = searchParams.get("status")?.split(",") || []
  const priorityFilter = searchParams.get("priority")?.split(",") || []
  const labelFilter = searchParams.get("label")?.split(",") || []

  const filteredColumns = React.useMemo(() => {
    return columns.map(col => ({
        ...col,
        tasks: col.tasks.filter(task => {
            const matchSearch = !searchQuery || task.title.toLowerCase().includes(searchQuery)
            const matchStatus = statusFilter.length === 0 || statusFilter.includes(col.id)
            const matchPriority = priorityFilter.length === 0 || priorityFilter.includes(task.priority || "none")
            const matchLabel = labelFilter.length === 0 || task.labels?.some(l => labelFilter.includes(l.id))
            
            return matchSearch && matchStatus && matchPriority && matchLabel
        })
    }))
  }, [columns, searchQuery, statusFilter, priorityFilter, labelFilter])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement to start drag (prevents accidental drags)
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function findColumn(id: string | undefined) {
    if (!id) return undefined
    return columns.find((c) => c.id === id || c.tasks.some((t) => t.id === id))
  }

  function handleDragStart(event: DragStartEvent) {
    const { active } = event
    setActiveTask(active.data.current?.task || null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    const overId = over?.id

    if (!overId || active.id === overId) return

    const activeColumn = findColumn(active.id as string)
    const overColumn = findColumn(overId as string)

    if (!activeColumn || !overColumn) return

    if (activeColumn !== overColumn) {
      setColumns((prev) => {
        const activeColIndex = prev.findIndex((c) => c.id === activeColumn.id)
        const overColIndex = prev.findIndex((c) => c.id === overColumn.id)

        return prev.map((col, index) => {
          if (index === activeColIndex) {
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== active.id),
            }
          }
          if (index === overColIndex) {
            const overTaskIndex = col.tasks.findIndex((t) => t.id === overId)
            const isBelowOverItem =
              over &&
              active.rect.current.translated &&
              active.rect.current.translated.top >
                over.rect.top + over.rect.height;

            const modifier = isBelowOverItem ? 1 : 0;
            const newIndex = overTaskIndex >= 0 ? overTaskIndex + modifier : col.tasks.length + 1;

            // Clone active task and update its status_id
            const activeTask = active.data.current?.task
            const updatedTask = { ...activeTask, status_id: col.id }
            
            return {
              ...col,
              tasks: [
                ...col.tasks.slice(0, newIndex),
                updatedTask,
                ...col.tasks.slice(newIndex, col.tasks.length),
              ],
            }
          }
          return col
        })
      })
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    const activeId = active.id
    const overId = over?.id

    if (!overId) {
      setActiveTask(null)
      return
    }

    const activeColumn = findColumn(activeId as string)
    const overColumn = findColumn(overId as string) // This might be the column itself or a task in it

    if (activeColumn && overColumn) {
      const activeColIndex = columns.findIndex((c) => c.id === activeColumn.id)
      const overColIndex = columns.findIndex((c) => c.id === overColumn.id)

      if (activeColIndex === overColIndex) {
        // Same column reorder
        const activeIndex = activeColumn.tasks.findIndex((t) => t.id === activeId)
        const overIndex = overColumn.tasks.findIndex((t) => t.id === overId)

        if (activeIndex !== overIndex) {
            const newColumns = [...columns]
            newColumns[activeColIndex].tasks = arrayMove(activeColumn.tasks, activeIndex, overIndex)
            setColumns(newColumns)
            
             // Server update for sort order
            updateTaskStatus({
                taskId: activeId as string,
                statusId: activeColumn.id,
                sortOrder: overIndex
            }).then(() => {
                router.refresh()
            }).catch(err => {
                toast.error(`Failed to save order: ${err.message}`)
                console.error(err)
                setColumns(initialStatuses) // Revert
            })
        }
      } else {
        // Different column move (already handled in DragOver for UI, now persist)
        // Find where it ended up in the state
        const task = columns[overColIndex].tasks.find(t => t.id === activeId)
        if (task) {
            const newIndex = columns[overColIndex].tasks.indexOf(task)
             updateTaskStatus({
                taskId: activeId as string,
                statusId: overColumn.id,
                sortOrder: newIndex
            }).then(() => {
                router.refresh()
            }).catch(err => {
                toast.error(`Failed to save status: ${err.message}`)
                console.error(err)
                setColumns(initialStatuses) // Revert
            })
        }
      }
    }

    setActiveTask(null)
  }

  const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.5',
        },
      },
    }),
  }

  if (!mounted) {
      return null // Or a loading skeleton
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-6 min-h-[500px]">
        {filteredColumns.map((col) => {
          return (
            <DroppableColumn key={col.id} column={col}>
              <SortableContext
                id={col.id}
                items={col.tasks.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3 min-h-[200px]" >
                  {col.tasks.map((task) => (
                    <SortableTaskItem 
                        key={task.id} 
                        task={task} 
                        projectId={projectId} 
                        onTaskClick={(id) => {
                            const params = new URLSearchParams(window.location.search)
                            params.set("taskId", id)
                            router.push(`?${params.toString()}`)
                        }}
                    />
                  ))}
                  {col.tasks.length === 0 && (
                     <div className="h-[100px] border-2 border-dashed border-black/20 flex items-center justify-center text-muted-foreground text-xs font-mono">
                       DROP HERE
                     </div>
                  )}
                </div>
              </SortableContext>
            </DroppableColumn>
          )
        })}
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? (
            <TaskCard
            task={{
                id: activeTask.id,
                title: activeTask.title,
                status: "todo",
                priority: (activeTask.priority as any) || "medium",
                dueDate: activeTask.due_date || undefined
            }}
            isDragging
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
