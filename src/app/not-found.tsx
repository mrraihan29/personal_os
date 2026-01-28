import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background text-foreground p-4">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-9xl font-heading font-extrabold tracking-tighter text-primary">
          404
        </h1>
        <div className="space-y-2">
            <h2 className="text-2xl font-bold uppercase tracking-wide">
            Page Not Found
            </h2>
            <p className="text-muted-foreground font-mono text-sm">
            The page you are looking for does not exist or has been moved.
            </p>
        </div>
        
        <div className="pt-4">
            <Link href="/dashboard">
            <Button size="lg" className="border-2 border-black shadow-hard hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform">
                Return Dashboard
            </Button>
            </Link>
        </div>
      </div>
    </div>
  )
}
