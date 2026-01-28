"use client"

import * as React from "react"
import { Bell, Wifi } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserNav } from "@/components/layout/user-nav"
import { cn } from "@/lib/utils"

interface HeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  // Breadcrumb logic can be dynamic
}

import { MobileSidebar } from "@/components/layout/mobile-sidebar"
import { ThemeToggle } from "@/components/layout/theme-toggle"

export function Header({ className, ...props }: HeaderProps) {
  return (
    <header 
      className={cn(
        "fixed top-0 right-0 h-16 bg-white border-b-thick border-black z-30 flex items-center justify-between px-6 transition-all duration-300",
        // Mobile: full width (pl-0), Desktop: offset by sidebar (pl-[...])
        "w-full pl-0 md:pl-[var(--sidebar-width,280px)]",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-4">
        <MobileSidebar />
        
        {/* BREADCRUMB - Hidden on mobile for space? Or keep */}
        <div className="hidden md:flex items-center gap-2 font-mono text-sm text-muted-foreground">
            <span className="text-black font-bold">HOME</span>
            <span>{">"}</span>
            <span>DASHBOARD</span>
        </div>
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

        <UserNav />
      </div>
    </header>
  )
}
