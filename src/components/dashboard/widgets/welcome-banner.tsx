"use client"

import { Card } from "@/components/ui/card"
import { Sun } from "lucide-react"

export function WelcomeBanner() {
  const date = new Date().toLocaleDateString("en-US", { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <Card className="p-6 bg-white flex flex-col justify-between relative overflow-hidden group">
      <div className="z-10 relative">
        <h2 className="text-3xl font-heading font-bold tracking-tight">
          Good Morning, mrraihan.
        </h2>
        <p className="text-muted-foreground font-mono mt-2">
          {date} • Jakarta, ID
        </p>
      </div>
      
      <div className="absolute top-[-20px] right-[-20px] opacity-10 group-hover:opacity-20 transition-opacity">
        <Sun className="w-48 h-48 rotate-12" />
      </div>
    </Card>
  )
}
