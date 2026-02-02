import { Skeleton } from "@/components/ui/skeleton"

export function KanbanSkeleton() {
  return (
    <div className="flex gap-6 overflow-x-auto pb-6 min-h-[500px]">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="min-w-[300px] w-[300px] flex-shrink-0 bg-muted/20 border-r-2 border-dashed border-black/10 p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Skeleton className="w-3 h-3 rounded-full" />
                    <Skeleton className="h-4 w-24 bg-black/10" />
                    <Skeleton className="h-4 w-6 bg-black/10" />
                </div>
            </div>
            
            {/* Tasks */}
            <div className="space-y-3">
                {[1, 2, 3].map((j) => (
                    <div key={j} className="h-32 bg-white border-2 border-black/10 rounded-md p-4 space-y-3">
                        <Skeleton className="h-4 w-3/4 bg-black/5" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-5 w-16 rounded-full bg-black/5" />
                            <Skeleton className="h-5 w-16 rounded-full bg-black/5" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
      ))}
    </div>
  )
}
