"use client"

import * as React from "react"
import { Menu, LayoutDashboard, Briefcase, Wallet, BookOpen, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "./sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function MobileSidebar() {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()

  // Navigation Items (Mirrors Sidebar)
  const navItems = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Projects", href: "/projects", icon: Briefcase },
    { title: "Finance", href: "/finance", icon: Wallet },
    { title: "Knowledge", href: "/knowledge", icon: BookOpen },
    { title: "Settings", href: "/settings", icon: Settings },
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-[280px] border-r-thick border-black">
        {/* REUSE SIDEBAR LOGIC OR JUST RENDER A SIMPLE NAV */}
        {/* Reusing Sidebar component might be complex due to its internal fixed positioning logic. 
            Let's build a simple accessible mobile nav here. */}
        
        <div className="h-full flex flex-col bg-white">
            <div className="h-16 flex items-center px-6 border-b-thick border-black bg-black text-white">
                <span className="font-heading font-bold text-xl tracking-tighter">PERSONAL OS</span>
            </div>
            
            <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                    return (
                        <Link 
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={cn(
                                "flex items-center gap-3 p-3 font-bold border-2 border-transparent transition-all",
                                isActive 
                                    ? "bg-primary border-black shadow-hard" 
                                    : "hover:bg-muted"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.title}
                        </Link>
                    )
                })}
            </nav>
        </div>
      </SheetContent>
    </Sheet>
  )
}
