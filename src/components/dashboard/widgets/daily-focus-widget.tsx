"use client"

import { useState, useTransition, useRef, useEffect } from "react"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Star, Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { addTodo, toggleTodo, toggleHighlight, deleteTodo, clearCompletedSafe, getTodos } from "@/modules/todos/actions"
import { toast } from "sonner"

interface Todo {
  id: string
  text: string
  isCompleted: boolean
  isHighlighted: boolean
}

export function DailyFocusWidget() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  // Fetch initial data
  useEffect(() => {
    const fetchTodos = async () => {
        try {
            const data = await getTodos()
            // Map db keys (snake_case from drizzle query usually returns camelCase if schema defined right, 
            // but query.todos.findMany follows schema property names which are camelCase keys in definition)
            // Let's verify field names from schema: userId, text, isCompleted, isHighlighted...
            // It matches.
            setTodos(data as Todo[])
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }
    fetchTodos()
  }, [])

  const handleAdd = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!inputValue.trim()) return

    const tempId = Math.random().toString()
    const newTodo: Todo = { id: tempId, text: inputValue, isCompleted: false, isHighlighted: false }
    
    // Optimistic Update
    setTodos(prev => [newTodo, ...prev])
    setInputValue("")

    startTransition(async () => {
        try {
            await addTodo(newTodo.text)
            // Refresh logic if needed, but actions revalidate path /dashboard
            // We might want to re-fetch to get real ID, ensuring delete works later.
            // For now, simple re-fetch or assume server reloads page since standard form action behavior not used here.
            // Since we use client component state, revalidatePath won't update *this* state automatically unless we use a server component wrapper or router.refresh()
            // Let's just re-fetch silently
            const updated = await getTodos()
            setTodos(updated as Todo[])
        } catch (e) {
            // Revert
            setTodos(prev => prev.filter(t => t.id !== tempId))
            toast.error("Failed to add task")
        }
    })
  }

  const handleToggle = (id: string, current: boolean) => {
    // Optimistic
    setTodos(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !current } : t))
    
    startTransition(async () => {
       await toggleTodo(id, !current)
       // Refresh order? Completed usually stay but maybe dim.
    })
  }

  const handleHighlight = (id: string, current: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, isHighlighted: !current } : t))
    startTransition(async () => { await toggleHighlight(id, !current) })
  }

  const handleDelete = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
    startTransition(async () => { await deleteTodo(id) })
  }

  const handleClearCompleted = () => {
    setTodos(prev => prev.filter(t => !t.isCompleted))
    startTransition(async () => { await clearCompletedSafe() })
  }

  // Sort: Highlighted first, then new, then completed
  // Actually, let's keep it simple: Db returns sorted order.
  // But for optimistic, we might want to respect that. 
  // For 'Daily Focus', usually chronological is fine, or simple manual sort.
  // Let's just render as is from state.

  return (
    <Card className="h-full border-thick border-black shadow-hard flex flex-col bg-white">
      <CardHeader className="flex flex-row items-center justify-between border-b border-black p-4 py-3 bg-neutral-50 shrink-0">
        <div className="flex items-center gap-2">
            <h3 className="font-heading text-lg tracking-tight">DAILY LIST</h3>
            <span className="bg-black text-white text-[10px] px-1.5 py-0.5 font-mono rounded-none">
                {todos.filter(t => !t.isCompleted).length} 
            </span>
        </div>
        {todos.some(t => t.isCompleted) && (
            <button 
                onClick={handleClearCompleted}
                className="text-[10px] font-mono hover:bg-red-100 hover:text-red-900 px-2 py-1 transition-colors uppercase"
                title="Clear completed tasks"
            >
                Clear Done
            </button>
        )}
      </CardHeader>
      
      <div className="p-3 border-b border-black bg-white">
        <form onSubmit={handleAdd} className="relative">
            <Input 
                ref={inputRef}
                placeholder="What's your focus today?" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="border-0 border-b-2 border-dashed border-neutral-300 focus-visible:ring-0 focus-visible:border-black rounded-none h-auto font-medium placeholder:text-neutral-400 bg-transparent shadow-none focus-visible:bg-transparent focus-visible:shadow-none [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset] [&:-webkit-autofill]:-webkit-text-fill-color-black"
                autoComplete="off"
            />
        </form>
      </div>

      <CardContent className="flex-1 p-0 overflow-y-auto min-h-[200px]">
        {isLoading ? (
            <div className="flex items-center justify-center h-full text-neutral-400">
                <Loader2 className="w-6 h-6 animate-spin" />
            </div>
        ) : todos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-400 p-8 text-center opacity-50">
                <p className="text-sm font-mono lowercase">no focus yet.</p>
                <p className="text-xs">type above to start.</p>
            </div>
        ) : (
            <div className="flex flex-col">
                {todos.map((todo) => (
                    <div 
                        key={todo.id}
                        className={cn(
                            "group flex items-center gap-5 p-5 hover:bg-neutral-100 transition-colors border-b border-neutral-100 last:border-0",
                            todo.isHighlighted && "bg-neutral-50 border-l-[6px] border-l-black border-y border-y-neutral-200"
                        )}
                    >
                        <button 
                            onClick={() => handleToggle(todo.id, todo.isCompleted)}
                            className={cn(
                                "w-5 h-5 border-2 border-black flex items-center justify-center transition-all hover:scale-105 shrink-0",
                                todo.isCompleted ? "bg-black" : "bg-transparent"
                            )}
                        >
                            {todo.isCompleted && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                        </button>
                        
                        <span className={cn(
                            "flex-1 font-medium text-sm transition-all",
                            todo.isCompleted ? "text-neutral-400 line-through decoration-2" : "text-black",
                            todo.isHighlighted && !todo.isCompleted && "font-bold tracking-tight"
                        )}>
                            {todo.text}
                        </span>

                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => handleHighlight(todo.id, todo.isHighlighted)} 
                                className={cn(
                                    "p-1.5 hover:bg-black hover:text-white transition-colors rounded-none",
                                    todo.isHighlighted ? "text-black opacity-100" : "text-neutral-400"
                                )}
                                title="Highlight"
                            >
                                <Star className={cn("w-4 h-4", todo.isHighlighted && "fill-current")} />
                            </button>
                            <button 
                                onClick={() => handleDelete(todo.id)}
                                className="p-1.5 hover:bg-red-500 hover:text-white text-neutral-400 transition-colors rounded-none"
                                title="Delete"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </CardContent>
    </Card>
  )
}
