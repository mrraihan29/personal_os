"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface MaskedValueProps {
  value: string | number
  isSensitive?: boolean
  className?: string
  defaultVisible?: boolean
}

export function MaskedValue({
  value,
  isSensitive = true,
  className,
  defaultVisible = false,
}: MaskedValueProps) {
  const [isVisible, setIsVisible] = React.useState(defaultVisible)

  const toggleVisibility = () => setIsVisible(!isVisible)

  if (!isSensitive) {
    return <span className={className}>{value}</span>
  }

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <span className={cn(
        "font-mono transition-all",
        !isVisible && "tracking-widest opacity-80 select-none bg-black text-white px-1"
      )}>
        {isVisible ? value : "///////"}
      </span>
      <button
        onClick={toggleVisibility}
        className="text-muted-foreground hover:text-foreground transition-colors p-1"
        aria-label={isVisible ? "Hide value" : "Show value"}
        type="button"
      >
        {isVisible ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
      </button>
    </div>
  )
}
