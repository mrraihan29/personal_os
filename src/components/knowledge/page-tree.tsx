"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { FileText, ChevronRight, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CreatePageDialog } from "./create-page-dialog"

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

// Helper to flatten pages (replicated from page.tsx to avoid props drilling complexity for now)
const flattenPages = (nodes: Page[]): {id: string, title: string}[] => {
    let flat: {id: string, title: string}[] = []
    for (const node of nodes) {
        flat.push({ id: node.id, title: node.title })
        if (node.children) {
            flat = [...flat, ...flattenPages(node.children)]
        }
    }
    return flat
}

import { deletePage } from "@/modules/knowledge/actions"
import { toast } from "sonner"
import { MoreHorizontal, Trash2, Pencil } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"

function PageItem({ page, level = 0 }: { page: Page; level?: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const isActive = pathname === `/knowledge/${page.slug}`
  const [isExpanded, setIsExpanded] = React.useState(true)
  const hasChildren = page.children && page.children.length > 0

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
        const result = await deletePage(page.id)
        if (result.success) {
            toast.success("Page deleted")
            router.refresh()
            // If we are on this page, maybe redirect?
            if (isActive) {
                router.push("/knowledge")
            }
        } else {
            toast.error(result.error)
        }
    } catch (error) {
        // eslint-disable-next-line
        console.error(error)
        toast.error("Failed to delete page")
    }
  }

  const handleRename = (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      toast.info("Rename coming soon!")
  }

  return (
    <div>
      <Link
        href={`/knowledge/${page.slug}`}
        className={cn(
          "group flex items-center gap-2 p-2 text-sm font-medium border-2 border-transparent transition-all pr-1",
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
        <span className="truncate flex-1">{page.title}</span>

        {/* ACTIONS MENU */}
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/10 rounded-sm focus:opacity-100 focus:outline-none" onClick={(e) => e.preventDefault()}>
                    <MoreHorizontal className="w-3 h-3" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px] border-2 border-black z-50">
                <DropdownMenuItem onClick={handleRename} className="cursor-pointer">
                    <Pencil className="mr-2 h-3.5 w-3.5" />
                    Rename
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
                    <Trash2 className="mr-2 h-3.5 w-3.5" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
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


    </div>
  )
}
