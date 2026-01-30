"use client"

import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-black/20 rounded-lg min-h-[200px]",
      className
    )}>
      {Icon && (
        <div className="p-4 bg-neutral-100 rounded-full mb-4">
            <Icon className="w-8 h-8 text-neutral-500" />
        </div>
      )}
      <h3 className="font-heading font-bold text-lg mb-2">{title}</h3>
      <p className="text-muted-foreground font-mono text-sm max-w-sm mb-6">
        {description}
      </p>
      {action}
    </div>
  )
}
