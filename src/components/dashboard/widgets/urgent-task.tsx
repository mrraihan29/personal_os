"use client"

import { Card } from "@/components/ui/card"
import { CheckCircle2, AlertCircle, Clock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface UrgentTaskProps {
  task?: {
    id: string
    title: string
    due_date: Date | string | null
    priority: string | null
    project_id: string
  }
}

export function UrgentTask({ task }: UrgentTaskProps) {
  if (!task) {
    return (
      <Card className="h-full p-5 bg-black text-white flex flex-col justify-between border-thick shadow-hard relative overflow-hidden">
         <div className="z-10">
             <div className="flex items-center gap-2 text-gray-400 mb-2">
                 <CheckCircle2 className="w-4 h-4" />
                 <span className="text-xs font-mono uppercase tracking-widest">All Clear</span>
             </div>
             <p className="text-lg font-bold leading-tight">
                 No urgent tasks pending.
             </p>
         </div>
         <Link href="/projects">
            <Button size="sm" variant="secondary" className="w-full font-bold text-xs">
                View Projects
            </Button>
         </Link>
          <div className="absolute bottom-[-10px] right-[-10px] opacity-20">
             <CheckCircle2 className="w-24 h-24" />
         </div>
      </Card>
    )
  }

  // Calculate if overdue
  const isOverdue = task.due_date && new Date(task.due_date) < new Date()

  return (
    <Card className={cn(
        "h-full p-5 flex flex-col justify-between border-thick shadow-hard relative overflow-hidden group transition-all hover:bg-black hover:text-white",
        "bg-yellow-400 text-black border-black" 
    )}>
      <div className="z-10">
         <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2">
                 <AlertCircle className="w-4 h-4" />
                 <span className="text-xs font-mono uppercase tracking-widest font-bold">High Priority</span>
             </div>
             {task.due_date && (
                 <span className={cn(
                     "text-xs font-mono px-1.5 py-0.5 border border-black group-hover:border-white",
                     isOverdue ? "bg-red-500 text-white" : "bg-transparent"
                 )}>
                    {isOverdue ? "OVERDUE" : "TODAY"}
                 </span>
             )}
         </div>
         <h3 className="text-lg font-heading font-black leading-tight line-clamp-2 mb-2">
             {task.title}
         </h3>
      </div>
      
      <div className="z-10 mt-auto">
         <Link href={`/projects`}> {/* Ideally deep link to project/task */}
            <Button size="sm" className="w-full bg-black text-white hover:bg-white hover:text-black border-2 border-transparent hover:border-black transition-all text-xs font-bold">
                Complete Now <ArrowRight className="w-3 h-3 ml-2" />
            </Button>
         </Link>
      </div>
    </Card>
  )
}
