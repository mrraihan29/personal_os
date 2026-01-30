"use client"

import { LayoutGrid, List, GanttChart } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useRouter, usePathname, useSearchParams } from "next/navigation"

interface ViewSwitcherProps {
  view: "board" | "list" | "timeline"
}

export function ViewSwitcher({ view }: ViewSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleViewChange = (newView: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("view", newView)
    router.replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center p-1 gap-1 border-thick border-black rounded-lg bg-white shadow-hard">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleViewChange("board")}
        className={cn(
          "flex items-center gap-2 h-8 px-3 rounded-md transition-all border-2 border-transparent",
          view === "board" 
            ? "bg-black text-white hover:bg-black/90 hover:text-white border-black" 
            : "text-muted-foreground hover:bg-neutral-100 placeholder:border-transparent"
        )}
      >
        <LayoutGrid className="w-4 h-4" />
        <span className="font-heading font-bold text-xs">Board</span>
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleViewChange("list")}
        className={cn(
          "flex items-center gap-2 h-8 px-3 rounded-md transition-all border-2 border-transparent",
          view === "list" 
            ? "bg-black text-white hover:bg-black/90 hover:text-white border-black" 
            : "text-muted-foreground hover:bg-neutral-100 placeholder:border-transparent"
        )}
      >
        <List className="w-4 h-4" />
        <span className="font-heading font-bold text-xs">List</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleViewChange("timeline")}
        className={cn(
          "flex items-center gap-2 h-8 px-3 rounded-md transition-all border-2 border-transparent",
          view === "timeline" 
            ? "bg-black text-white hover:bg-black/90 hover:text-white border-black" 
            : "text-muted-foreground hover:bg-neutral-100 placeholder:border-transparent"
        )}
      >
        <GanttChart className="w-4 h-4" />
        <span className="font-heading font-bold text-xs">Timeline</span>
      </Button>
    </div>
  )
}
