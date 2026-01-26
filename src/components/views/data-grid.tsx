"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

// Generic column definition
interface Column<T> {
  id: string
  header: string
  accessor: keyof T | ((row: T) => React.ReactNode)
  className?: string
}

interface DataGridProps<T> {
  columns: Column<T>[]
  data: T[]
  className?: string
  pageSize?: number
}

export function DataGrid<T extends { id: string }>({
  columns,
  data,
  className,
  pageSize = 10,
}: DataGridProps<T>) {
  const [currentPage, setCurrentPage] = React.useState(0)
  const [sortColumn, setSortColumn] = React.useState<string | null>(null)
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc")

  // Calculate pagination
  const totalPages = Math.ceil(data.length / pageSize)
  const startIndex = currentPage * pageSize
  const endIndex = startIndex + pageSize
  
  // Sort data if needed
  const sortedData = React.useMemo(() => {
    if (!sortColumn) return data
    
    const column = columns.find(c => c.id === sortColumn)
    if (!column) return data
    
    return [...data].sort((a, b) => {
      const aValue = typeof column.accessor === 'function' 
        ? String(column.accessor(a)) 
        : String(a[column.accessor])
      const bValue = typeof column.accessor === 'function' 
        ? String(column.accessor(b)) 
        : String(b[column.accessor])
      
      const comparison = aValue.localeCompare(bValue)
      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [data, sortColumn, sortDirection, columns])
  
  const paginatedData = sortedData.slice(startIndex, endIndex)

  // Handle sort click
  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(columnId)
      setSortDirection("asc")
    }
  }

  // Get cell value
  const getCellValue = (row: T, column: Column<T>): React.ReactNode => {
    if (typeof column.accessor === 'function') {
      return column.accessor(row)
    }
    return String(row[column.accessor] ?? '')
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="border-thick border-black bg-white shadow-hard">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            {/* HEADER */}
            <thead className="text-xs uppercase bg-black text-white font-heading font-bold">
              <tr>
                {columns.map((column) => (
                  <th 
                    key={column.id}
                    onClick={() => handleSort(column.id)}
                    className={cn(
                      "px-6 py-4 border-b-2 border-black whitespace-nowrap cursor-pointer hover:bg-white/10 transition-colors",
                      column.className
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {column.header}
                      {sortColumn === column.id && (
                        <span className="text-accent">
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            
            {/* BODY */}
            <tbody className="font-mono">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIndex) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "bg-white border-b-2 border-black hover:bg-accent hover:text-black transition-colors",
                      rowIndex % 2 === 1 && "bg-muted/30"
                    )}
                  >
                    {columns.map((column) => (
                      <td 
                        key={column.id} 
                        className={cn(
                          "px-6 py-4 border-r-2 border-black last:border-r-0",
                          column.className
                        )}
                      >
                        {getCellValue(row, column)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-mono">
            Showing {startIndex + 1}-{Math.min(endIndex, data.length)} of {data.length}
          </span>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(0)}
              disabled={currentPage === 0}
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <span className="px-3 py-1 border-thick border-black bg-white font-mono text-sm">
              {currentPage + 1} / {totalPages}
            </span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage === totalPages - 1}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(totalPages - 1)}
              disabled={currentPage === totalPages - 1}
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
