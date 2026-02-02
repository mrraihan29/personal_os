import { Skeleton } from "@/components/ui/skeleton"

export function ListViewSkeleton() {
  return (
    <div className="w-full space-y-4 p-6">
        <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-8 w-48" />
            <div className="flex gap-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
            </div>
        </div>
        
        <div className="border rounded-lg bg-white">
            <div className="h-10 border-b flex items-center px-4 gap-4 bg-muted/50">
                 <Skeleton className="h-4 w-6" />
                 <Skeleton className="h-4 w-1/4" />
                 <Skeleton className="h-4 w-24 ml-auto" />
                 <Skeleton className="h-4 w-32" />
            </div>
            {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-14 border-b flex items-center px-4 gap-4">
                     <Skeleton className="h-4 w-4 rounded-full" />
                     <Skeleton className="h-5 w-1/3" />
                     <Skeleton className="h-6 w-16 ml-auto rounded-full" />
                     <Skeleton className="h-4 w-24" />
                </div>
            ))}
        </div>
    </div>
  )
}
