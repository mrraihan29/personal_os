"use client"

import * as React from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { cn } from "@/lib/utils"

interface AppShellProps {
  children: React.ReactNode
  className?: string
}

export function AppShell({ children, className }: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  return (
    <div 
      className="min-h-screen bg-transparent font-body text-black"
      style={{ "--sidebar-width": isCollapsed ? "80px" : "280px" } as React.CSSProperties}
    >
      {/* SIDEBAR */}
      {/* SIDEBAR - Hidden on mobile */}
      <Sidebar 
        isCollapsed={isCollapsed} 
        onToggle={() => setIsCollapsed(!isCollapsed)} 
        className="hidden md:flex" 
      />

      {/* HEADER */}
      {/* Header width logic is handled inside component or via CSS variable normally, 
          for simplicity in v1 we hardcode the padding offset here or in the header component
      */}
      <Header />

      {/* MAIN CONTENT */}
      <main 
        className={cn(
          "min-h-screen transition-all duration-300 space-y-6",
          "ml-0 md:ml-[var(--sidebar-width)] px-6 pb-6 pt-24", // Dynamic margin based on sidebar state
          className
        )}
      >
        {children}
      </main>
    </div>
  )
}
