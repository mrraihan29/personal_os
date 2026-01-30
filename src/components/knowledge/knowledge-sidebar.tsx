"use client"

import * as React from "react"
import { PageTree } from "@/components/knowledge/page-tree"
import { cn } from "@/lib/utils"

interface KnowledgeSidebarProps {
  pages: any[] // Using any to bypass recursive type mismatch for now, clean up later
}

export function KnowledgeSidebar({ pages }: KnowledgeSidebarProps) {
  return (
    <aside 
      className={cn(
        "flex-shrink-0 border-thick border-black bg-white relative flex flex-col w-[280px] h-full hidden md:flex" 
      )}
    >
       {/* HEADER */}
       <div className={cn(
           "py-6 px-8 border-b-thick border-black bg-black text-white flex items-center justify-center overflow-hidden whitespace-nowrap flex-shrink-0"
       )}>
          <h2 className="font-heading font-bold text-lg leading-none">KNOWLEDGE BASE</h2>
       </div>

       {/* CONTENT */}
       <div className="overflow-y-auto flex-1">
           <PageTree pages={pages} />
       </div>
    </aside>
  )
}
