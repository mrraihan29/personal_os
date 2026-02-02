import { Skeleton } from "@/components/ui/skeleton"

export function DashboardSkeleton() {
  return (
    <div className="h-full p-6 space-y-6 overflow-hidden flex flex-col">
        {/* Welcome Banner Skeleton */}
        <div className="w-full h-48 rounded-xl bg-neutral-100 border-2 border-black/5 animate-pulse relative overflow-hidden">
             <div className="absolute top-6 left-6 space-y-3">
                 <Skeleton className="h-8 w-64 bg-black/10" />
                 <Skeleton className="h-4 w-48 bg-black/5" />
             </div>
        </div>

        {/* Grid Skeleton */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-0">
             {/* Left Column (2 cols wide) */}
            <div className="lg:col-span-2 space-y-6 flex flex-col h-full min-h-0">
                <Skeleton className="flex-1 rounded-xl border-2 border-black/5 bg-white/50" /> {/* Tasks Widget */}
                <Skeleton className="h-1/3 rounded-xl border-2 border-black/5 bg-white/50" /> {/* Quick Actions */}
            </div>

            {/* Middle Column */}
            <div className="flex flex-col gap-6 h-full min-h-0">
                <Skeleton className="flex-1 rounded-xl border-2 border-black/5 bg-white/50" /> {/* Daily Focus */}
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-6 h-full min-h-0">
                <Skeleton className="flex-1 rounded-xl border-2 border-black/5 bg-white/50" /> {/* Finance */}
            </div>
        </div>
    </div>
  )
}
