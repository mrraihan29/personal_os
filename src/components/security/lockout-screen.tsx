import * as React from "react"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface LockoutScreenProps {
  /**
   * Time remaining in seconds
   */
  retryAfter?: number
  onContactAdmin?: () => void
}

export function LockoutScreen({ 
  retryAfter = 900, // 15 minutes default
  onContactAdmin 
}: LockoutScreenProps) {
  // Simple countdown logic could go here, for now static presentation
  const minutes = Math.floor(retryAfter / 60)
  const seconds = retryAfter % 60

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white p-6 animate-in fade-in duration-300">
      <div className="flex flex-col items-center space-y-8 max-w-md text-center p-8 border-thick border-white shadow-[8px_8px_0px_0px_#ffffff]">
        <div className="p-6 bg-danger rounded-full border-thick border-white">
          <Lock className="w-16 h-16 text-black" strokeWidth={3} />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl font-heading font-bold tracking-tighter uppercase text-danger">
            Account Locked
          </h1>
          <p className="text-xl font-body">
            Too many failed login attempts.
            <br />
            For your security, access is suspended.
          </p>
        </div>

        <div className="w-full bg-white/10 p-4 border-2 border-dashed border-white/30 font-mono text-lg">
          Try again in {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>

        <Button 
          variant="secondary" 
          size="lg" 
          className="w-full border-white hover:bg-white hover:text-black"
          onClick={onContactAdmin}
        >
          CONTACT ADMIN
        </Button>
      </div>
    </div>
  )
}
