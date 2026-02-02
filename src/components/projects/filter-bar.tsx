"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Filter, X, Tag, Flag, Circle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface FilterBarProps {
  labels: { id: string; name: string; color: string | null }[]
  statuses: { id: string; name: string; color: string | null }[]
}

export function FilterBar({ labels, statuses }: FilterBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const searchQuery = searchParams.get("q") || ""
  const statusFilter = searchParams.get("status")?.split(",") || []
  const priorityFilter = searchParams.get("priority")?.split(",") || []
  const labelFilter = searchParams.get("label")?.split(",") || []

  // Helpers to update params
  const updateParams = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`?${params.toString()}`)
  }

  const toggleFilter = (key: string, currentValues: string[], value: string) => {
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value]
    
    updateParams(key, newValues.length > 0 ? newValues.join(",") : null)
  }

  const clearFilters = () => {
      const params = new URLSearchParams(searchParams.toString())
      params.delete("q")
      params.delete("status")
      params.delete("priority")
      params.delete("label")
      router.push(`?${params.toString()}`)
  }

  const hasFilters = searchQuery || statusFilter.length > 0 || priorityFilter.length > 0 || labelFilter.length > 0

  return (
    <div className="flex flex-col sm:flex-row gap-2 items-center pb-4">
      <div className="relative w-full sm:w-64">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => updateParams("q", e.target.value)}
          className="pl-8 bg-white"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
         {/* Status Filter */}
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 border-dashed text-xs">
                    <Circle className="mr-2 h-3.5 w-3.5" />
                    Status
                    {statusFilter.length > 0 && (
                        <>
                            <div className="mx-2 h-4 w-[1px] bg-neutral-200" />
                            <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                {statusFilter.length}
                            </Badge>
                            <div className="hidden space-x-1 lg:flex">
                                {statusFilter.length > 2 ? (
                                    <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                        {statusFilter.length} selected
                                    </Badge>
                                ) : (
                                    statuses
                                        .filter(s => statusFilter.includes(s.id))
                                        .map(s => (
                                            <Badge key={s.id} variant="secondary" className="rounded-sm px-1 font-normal">
                                                {s.name}
                                            </Badge>
                                        ))
                                )}
                            </div>
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
                <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {statuses.map(status => (
                    <DropdownMenuCheckboxItem
                        key={status.id}
                        checked={statusFilter.includes(status.id)}
                        onCheckedChange={() => toggleFilter("status", statusFilter, status.id)}
                    >
                        <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: status.color || "#000000" }} />
                        {status.name}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
         </DropdownMenu>

         {/* Priority Filter */}
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 border-dashed text-xs">
                    <Flag className="mr-2 h-3.5 w-3.5" />
                    Priority
                    {priorityFilter.length > 0 && (
                        <>
                            <div className="mx-2 h-4 w-[1px] bg-neutral-200" />
                            <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                {priorityFilter.length}
                            </Badge>
                            <div className="hidden space-x-1 lg:flex">
                                {priorityFilter.length > 2 ? (
                                    <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                        {priorityFilter.length} selected
                                    </Badge>
                                ) : (
                                    priorityFilter.map(p => (
                                        <Badge key={p} variant="secondary" className="rounded-sm px-1 font-normal uppercase">
                                            {p}
                                        </Badge>
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[150px]">
                <DropdownMenuLabel>Filter by priority</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {["urgent", "high", "medium", "low", "none"].map(priority => (
                    <DropdownMenuCheckboxItem
                        key={priority}
                        checked={priorityFilter.includes(priority)}
                        onCheckedChange={() => toggleFilter("priority", priorityFilter, priority)}
                        className="uppercase"
                    >
                        {priority}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
         </DropdownMenu>

          {/* Label Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 border-dashed text-xs">
                    <Tag className="mr-2 h-3.5 w-3.5" />
                    Labels
                    {labelFilter.length > 0 && (
                        <>
                            <div className="mx-2 h-4 w-[1px] bg-neutral-200" />
                             <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                {labelFilter.length}
                            </Badge>
                            <div className="hidden space-x-1 lg:flex">
                                {labelFilter.length > 2 ? (
                                    <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                        {labelFilter.length} selected
                                    </Badge>
                                ) : (
                                    labels
                                        .filter(l => labelFilter.includes(l.id))
                                        .map(l => (
                                            <Badge key={l.id} variant="secondary" className="rounded-sm px-1 font-normal">
                                                {l.name}
                                            </Badge>
                                        ))
                                )}
                            </div>
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
                <DropdownMenuLabel>Filter by label</DropdownMenuLabel>
                <DropdownMenuSeparator />
                 {labels.length === 0 && <div className="p-2 text-xs text-muted-foreground">No labels found</div>}
                {labels.map(label => (
                    <DropdownMenuCheckboxItem
                        key={label.id}
                        checked={labelFilter.includes(label.id)}
                        onCheckedChange={() => toggleFilter("label", labelFilter, label.id)}
                    >
                         <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: label.color || "#000000" }} />
                        {label.name}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
         </DropdownMenu>

         {hasFilters && (
             <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                className="h-9 px-2 text-xs lg:px-3"
            >
                 Reset
                 <X className="ml-2 h-4 w-4" />
             </Button>
         )}
      </div>
    </div>
  )
}
