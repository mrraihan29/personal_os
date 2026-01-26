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
  return (
    <div className="min-h-screen bg-transparent font-body text-black">
      {/* SIDEBAR */}
      <Sidebar />

      {/* HEADER */}
      {/* Header width logic is handled inside component or via CSS variable normally, 
          for simplicity in v1 we hardcode the padding offset here or in the header component
      */}
      <Header />

      {/* MAIN CONTENT */}
      <main 
        className={cn(
          "pt-16 pl-[280px] min-h-screen transition-all duration-300 p-6 space-y-6",
          className
        )}
      >
        {children}
      </main>
    </div>
  )
}
