"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Briefcase, 
  Wallet, 
  BookOpen, 
  Settings, 
  LogOut, 
  ChevronLeft,
  Search
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  // Expansion state can be controlled via global store later
}

export function Sidebar({ className, ...props }: SidebarProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  const navItems = [
    {
      section: "Main",
      items: [
        { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      ]
    },
    {
      section: "Work",
      items: [
        { title: "Projects", href: "/projects", icon: Briefcase },
      ]
    },
    {
      section: "Life",
      items: [
        { title: "Finance", href: "/finance", icon: Wallet },
        { title: "Knowledge", href: "/knowledge", icon: BookOpen },
      ]
    },
    {
      section: "System",
      items: [
        { title: "Settings", href: "/settings", icon: Settings },
      ]
    }
  ]

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-white border-r-thick border-black transition-all duration-300 z-40 flex flex-col",
        isCollapsed ? "w-[80px]" : "w-[280px]",
        className
      )} 
      {...props}
    >
      {/* HEADER */}
      <div className="h-16 flex items-center justify-between px-4 border-b-thick border-black flex-shrink-0">
        {!isCollapsed && (
          <span className="font-heading font-bold text-xl tracking-tighter truncate">
            PERSONAL OS
          </span>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          className="ml-auto rounded-none hover:bg-black hover:text-white"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <ChevronLeft className={cn("transition-transform", isCollapsed && "rotate-180")} />
        </Button>
      </div>

      {/* QUICK ACTIONS */}
      <div className="p-4 border-b-thick border-black bg-muted/20">
        <button className={cn(
          "w-full flex items-center gap-2 px-3 py-2 bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000] text-sm text-muted-foreground hover:bg-accent transition-colors text-left",
          isCollapsed && "justify-center px-0"
        )}>
          <Search className="w-4 h-4 text-black" />
          {!isCollapsed && <span>Search (Cmd+K)</span>}
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
        {navItems.map((section, idx) => (
          <div key={idx}>
            {!isCollapsed && (
              <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-widest pl-4 mb-2">
                {section.section}
              </h4>
            )}
            <div className="space-y-2">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 p-3 font-bold border-2 border-transparent transition-all duration-150",
                      isActive 
                        ? "bg-primary border-black shadow-hard translate-x-[-2px] translate-y-[-2px]" 
                        : "hover:bg-muted hover:translate-x-1",
                      isCollapsed && "justify-center px-0"
                    )}
                  >
                    <item.icon className="w-5 h-5 stroke-2" />
                    {!isCollapsed && <span>{item.title}</span>}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* FOOTER / USER */}
      <div className="p-4 border-t-thick border-black bg-white mt-auto">
        <div className={cn(
          "flex items-center gap-3 p-2 bg-muted/50 border-2 border-black",
          isCollapsed && "justify-center p-0 border-0 bg-transparent"
        )}>
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white font-bold text-xs ring-2 ring-white ring-offset-2 ring-offset-black">
            MR
          </div>
          {!isCollapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate">mrraihan</p>
              <p className="text-xs text-muted-foreground truncate">Admin</p>
            </div>
          )}
          {!isCollapsed && (
             <Button variant="ghost" size="icon" className="h-8 w-8 text-danger hover:bg-danger hover:text-white">
               <LogOut className="w-4 h-4" />
             </Button>
          )}
        </div>
      </div>
    </aside>
  )
}
