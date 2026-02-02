"use client"

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, Calendar, ChevronDown } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { updateTask, updateTaskStatus } from "@/modules/projects/actions"

// Define the Task type for the table
export type Task = {
    id: string
    title: string
    status: { id: string; name: string; color: string }
    priority: "none" | "low" | "medium" | "high" | "urgent"
    due_date: string | null
    assignee?: string
    labels?: { id: string; name: string; color: string | null }[]
}

interface ListViewProps {
    tasks: Task[]
    statuses: { id: string; name: string; color: string }[]
}

export function ListView({ tasks, statuses }: ListViewProps) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const router = useRouter()
  const searchParams = useSearchParams()

  const searchQuery = searchParams.get("q")?.toLowerCase() || ""
  const statusFilter = searchParams.get("status")?.split(",") || []
  const priorityFilter = searchParams.get("priority")?.split(",") || []
  const labelFilter = searchParams.get("label")?.split(",") || []

  const filteredTasks = React.useMemo(() => {
     return tasks.filter(task => {
        const matchSearch = !searchQuery || task.title.toLowerCase().includes(searchQuery)
        const matchStatus = statusFilter.length === 0 || statusFilter.includes(task.status.id)
        const matchPriority = priorityFilter.length === 0 || priorityFilter.includes(task.priority || "none")
        const matchLabel = labelFilter.length === 0 || task.labels?.some(l => labelFilter.includes(l.id))
        return matchSearch && matchStatus && matchPriority && matchLabel
     })
  }, [tasks, searchQuery, statusFilter, priorityFilter, labelFilter])

  const handleStatusChange = async (taskId: string, statusId: string) => {
    toast.promise(
        async () => {
            await updateTaskStatus({
                taskId,
                statusId,
                sortOrder: 0 
            })
            router.refresh()
        },
        {
            loading: 'Updating status...',
            success: 'Status updated',
            error: 'Failed to update status'
        }
    )
  }

  const handlePriorityChange = async (taskId: string, priority: string) => {
    toast.promise(
        async () => {
             await updateTask(taskId, { priority: priority as any })
             router.refresh()
        },
        {
            loading: 'Updating priority...',
            success: 'Priority updated',
            error: 'Failed to update priority'
        }
    )
  }

  const columns: ColumnDef<Task>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => {
        return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="-ml-4 hover:bg-neutral-100"
            >
              Title
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
      },
      cell: ({ row }) => (
          <div className="flex flex-col">
              <span className="font-medium font-heading">{row.getValue("title")}</span>
              <div className="flex gap-1 mt-1">
                  {row.original.labels?.map(label => (
                      <div key={label.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color || "#000000" }} title={label.name} />
                  ))}
              </div>
          </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="flex items-center gap-2 cursor-pointer hover:bg-neutral-100 p-1.5 rounded-md transition-colors w-fit">
                        <div className="w-2 h-2 rounded-full border border-black" style={{ backgroundColor: status.color }} />
                        <span className="text-xs font-mono uppercase">{status.name}</span>
                        <ChevronDown className="w-3 h-3 text-muted-foreground opacity-50" />
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {statuses.map((s) => (
                        <DropdownMenuItem 
                            key={s.id} 
                            onClick={() => handleStatusChange(row.original.id, s.id)}
                            className="flex items-center gap-2 cursor-pointer font-mono text-xs uppercase"
                        >
                            <div className="w-2 h-2 rounded-full border border-black" style={{ backgroundColor: s.color }} />
                            {s.name}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        )
      },
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.getValue("priority") as string
        const colors = {
            urgent: "bg-red-500 text-white border-red-700",
            high: "bg-orange-500 text-white border-orange-700",
            medium: "bg-yellow-400 text-black border-yellow-600",
            low: "bg-blue-400 text-white border-blue-600",
            none: "bg-gray-100 text-gray-500 border-gray-300"
        }
        
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Badge variant="outline" className={cn("border-2 uppercase text-[10px] h-5 px-2 cursor-pointer hover:opacity-80 transition-opacity flex gap-1 items-center", colors[priority as keyof typeof colors])}>
                        {priority}
                        <ChevronDown className="w-3 h-3" />
                    </Badge>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {["urgent", "high", "medium", "low", "none"].map((p) => (
                        <DropdownMenuItem 
                            key={p} 
                            onClick={() => handlePriorityChange(row.original.id, p)}
                            className="uppercase text-xs font-bold cursor-pointer"
                        >
                            {p}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        )
      },
    },
    {
      accessorKey: "due_date",
      header: "Due Date",
      cell: ({ row }) => {
        const date = row.getValue("due_date") as string
        if (!date) return <span className="text-muted-foreground text-xs hover:text-black cursor-pointer">-</span>
        return (
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-black cursor-pointer transition-colors">
                <Calendar className="w-3 h-3" />
                {new Date(date).toLocaleDateString()}
            </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: filteredTasks,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  })

  return (
    <div className="rounded-lg border-2 border-black bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-neutral-50 border-b-2 border-black">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent border-none">
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id} className="text-black font-bold h-10 first:pl-4">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className="border-b border-neutral-100 hover:bg-neutral-50 data-[state=selected]:bg-muted cursor-pointer"
                onClick={() => {
                    const params = new URLSearchParams(window.location.search)
                    params.set("taskId", row.original.id)
                    router.push(`?${params.toString()}`)
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="py-3 first:pl-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No tasks found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
