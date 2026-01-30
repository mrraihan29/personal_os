"use client"

import { Card } from "@/components/ui/card"


export function WelcomeBanner() {
  const date = new Date().toLocaleDateString("en-US", { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <Card className="h-full p-5 bg-white flex flex-col justify-center relative overflow-hidden shadow-hard border-thick">
      <div className="z-10 relative">
        <h2 className="text-2xl md:text-4xl font-heading font-black tracking-tight uppercase leading-none mb-2">
          Good Morning,<br/> mrraihan
        </h2>
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <p className="text-xs md:text-sm text-muted-foreground font-mono font-bold tracking-widest">
            {date.toUpperCase()} • ONLINE
            </p>
        </div>
      </div>
    </Card>
  )
}
