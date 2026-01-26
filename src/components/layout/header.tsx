"use client"

import * as React from "react"
import { Bell, Wifi } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  // Breadcrumb logic can be dynamic
}

export function Header({ className, ...props }: HeaderProps) {
  return (
    <header 
      className={cn(
        "fixed top-0 right-0 h-16 bg-white border-b-thick border-black z-30 flex items-center justify-between px-6 transition-all duration-300",
        // Width will be dynamic based on sidebar, but for now we assume Sidebar is present
        // In a real implementation, this would read sidebar state from context
        "w-full pl-[var(--sidebar-width,280px)]",
        className
      )}
      {...props}
    >
      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
        <span className="text-black font-bold">HOME</span>
        <span>{">"}</span>
        <span>DASHBOARD</span>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center gap-4">
        {/* STATUS INDICATOR */}
        <div className="flex items-center gap-2 px-3 py-1 bg-black text-white text-xs font-bold rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            ONLINE
        </div>

        <Button variant="ghost" size="icon" className="relative hover:bg-secondary">
          <Bell className="w-5 h-5 stroke-2" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-white" />
        </Button>
      </div>
    </header>
  )
}
