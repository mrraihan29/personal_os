"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { FileText, ChevronRight, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface Page {
  id: string
  title: string
  slug: string
  children?: Page[]
}

interface PageTreeProps {
  pages: Page[]
  className?: string
}

function PageItem({ page, level = 0 }: { page: Page; level?: number }) {
  const pathname = usePathname()
  const isActive = pathname === `/knowledge/${page.slug}`
  const [isExpanded, setIsExpanded] = React.useState(true)
  const hasChildren = page.children && page.children.length > 0

  return (
    <div>
      <Link
        href={`/knowledge/${page.slug}`}
        className={cn(
          "flex items-center gap-2 p-2 text-sm font-medium border-2 border-transparent transition-all",
          isActive 
            ? "bg-primary border-black shadow-[2px_2px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]"
            : "hover:bg-muted",
        )}
        style={{ paddingLeft: `${(level * 16) + 8}px` }}
      >
        {hasChildren && (
          <button 
            onClick={(e) => { e.preventDefault(); setIsExpanded(!isExpanded) }}
            className="p-0.5 hover:bg-black/10"
          >
            <ChevronRight className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-90")} />
          </button>
        )}
        <FileText className="w-4 h-4 flex-shrink-0" />
        <span className="truncate">{page.title}</span>
      </Link>
      
      {hasChildren && isExpanded && (
        <div>
          {page.children!.map((child) => (
            <PageItem key={child.id} page={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function PageTree({ pages, className }: PageTreeProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {/* SEARCH */}
      <div className="p-2 border-b-2 border-black mb-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000] text-sm">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search pages..." 
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>
      </div>

      {/* PAGES */}
      <div className="px-2 space-y-1">
        {pages.map((page) => (
          <PageItem key={page.id} page={page} />
        ))}
      </div>

      {/* ADD NEW */}
      <div className="p-2 border-t-2 border-black mt-4">
        <Button variant="ghost" className="w-full justify-start" size="sm">
          <Plus className="w-4 h-4 mr-2" /> New Page
        </Button>
      </div>
    </div>
  )
}
