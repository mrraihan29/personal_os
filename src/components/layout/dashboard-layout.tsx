"use client"

import * as React from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  const pathname = usePathname()
  const isKnowledgePage = pathname?.startsWith("/knowledge")

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar 
        isCollapsed={isCollapsed} 
        onToggle={() => setIsCollapsed(!isCollapsed)} 
      />
      <div className="flex-1 flex flex-col transition-all duration-300 ml-[280px]" style={{ marginLeft: isCollapsed ? "80px" : "280px" }}>
          <Header />
          <main 
            className={cn(
              "flex-1",
              // Default: Padded and Scrollable
              !isKnowledgePage && "p-8 pt-24 overflow-y-auto",
              // Knowledge: No padding (handled by page), cleared header, no scroll (handled by page)
              isKnowledgePage && "pt-16 overflow-hidden relative"
            )}
          >
            {children}
          </main>
      </div>
    </div>
  )
}
