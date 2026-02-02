"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { 
    Calendar, Check, ChevronDown, Flag, MessageSquare, 
    MoreHorizontal, Plus, Send, Trash2, X, Tag 
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { 
    updateTask, 
    updateTaskStatus, 
    getTaskDetails, 
    createSubtask, 
    toggleSubtask, 
    deleteSubtask,
    createComment,
    deleteComment,
    deleteTask,
    attachLabel,
    detachLabel,
    type TaskDetails 
} from "@/modules/projects/actions"
import { getAllUsers } from "@/modules/auth/actions"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"

export function TaskSheet() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const taskId = searchParams.get("taskId")
  
  const [task, setTask] = React.useState<TaskDetails | null>(null)
  const [loading, setLoading] = React.useState(false)
  
  // Local state for inputs
  const [newSubtask, setNewSubtask] = React.useState("")
  const [newComment, setNewComment] = React.useState("")
  const [allUsers, setAllUsers] = React.useState<{ id: string; name: string | null; avatar_url: string | null; email: string }[]>([])

  const isOpen = !!taskId

  React.useEffect(() => {
    if (taskId) {
        setLoading(true)
        getTaskDetails(taskId)
            .then(res => {
                if (res.success) {
                    setTask(res.data)
                } else {
                    toast.error(res.error)
                    closeSheet()
                }
            })
            .catch(() => toast.error("Failed to load task"))
            .finally(() => setLoading(false))
        
        // Load users for assignee picker
        getAllUsers().then(res => {
            if (res.success) setAllUsers(res.data)
        })
    }
  }, [taskId])

  const closeSheet = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("taskId")
    router.replace(`?${params.toString()}`) // Use replace to avoid history stack pollution
  }

  // --- HANDLERS ---

  const handleTitleChange = async (newTitle: string) => {
      if (!task || !newTitle.trim() || newTitle === task.title) return
      
      const oldTitle = task.title
      setTask({ ...task, title: newTitle }) // Optimistic

      const res = await updateTask(task.id, { title: newTitle })
      if (!res.success) {
          setTask({ ...task, title: oldTitle })
          toast.error("Failed to update title")
      } else {
          router.refresh()
      }
  }

  const handleDescriptionChange = async (newDesc: string) => {
      if (!task) return
      // We don't optmistic update description as it's large text, verify on blur
      // Actually let's just save on blur
      const res = await updateTask(task.id, { description: newDesc })
      if (res.success) {
          setTask({ ...task, description: newDesc })
          toast.success("Description saved")
      }
  }

  const handleStatusChange = async (statusId: string) => {
      if (!task) return
      // We need status object
      // This is tricky because we only have current status object. 
      // Ideally we should pass all statuses to this sheet, but for now let's just update and reload
      await updateTaskStatus({ taskId: task.id, statusId, sortOrder: 0 })
      router.refresh()
      // Reload task data to get new status object
      const res = await getTaskDetails(task.id)
      if (res.success) setTask(res.data)
  }

  const handlePriorityChange = async (priority: string) => {
      if (!task) return
      const res = await updateTask(task.id, { priority: priority as any })
      if (res.success) {
          setTask({ ...task, priority: priority as any })
          router.refresh()
      }
  }

  const handleAssigneeChange = async (userId: string | null) => {
      if (!task) return
      // Optimistic update
      const user = allUsers.find(u => u.id === userId)
      const oldAssignee = task.assignee
      
      setTask({ 
          ...task, 
          assignee: user ? { id: user.id, name: user.name, avatar_url: user.avatar_url } : null 
      })

      const res = await updateTask(task.id, { assigneeId: userId })
      if (!res.success) {
          setTask({ ...task, assignee: oldAssignee })
          toast.error("Failed to update assignee")
      } else {
          router.refresh()
      }
  }

  const handleDeleteTask = async () => {
      if (!task) return
      const res = await deleteTask(task.id)
      if (res.success) {
          toast.success("Task deleted")
          closeSheet()
          router.refresh()
      } else {
          toast.error("Failed to delete task")
      }
  }

  const handleDeleteComment = async (commentId: string) => {
      if (!task) return
      setTask({
          ...task,
          comments: task.comments.filter(c => c.id !== commentId)
      })
      await deleteComment(commentId)
  }

  // Subtasks
  const handleAddSubtask = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!task || !newSubtask.trim()) return

      const tempId = Math.random().toString()
      const optimisticSubtask = { 
          id: tempId, 
          task_id: task.id, 
          title: newSubtask, 
          is_completed: false, 
          sort_order: 999 
      }
      
      setTask({ ...task, subtasks: [...task.subtasks, optimisticSubtask] })
      setNewSubtask("")

      const res = await createSubtask({ taskId: task.id, title: optimisticSubtask.title })
      if (res.success) {
          setTask(prev => prev ? ({
              ...prev,
              subtasks: prev.subtasks.map(s => s.id === tempId ? res.data : s)
          }) : null)
      } else {
          toast.error("Failed to add subtask")
          // Revert
          setTask(prev => prev ? ({ ...prev, subtasks: prev.subtasks.filter(s => s.id !== tempId) }) : null)
      }
  }

  const handleToggleSubtask = async (subtaskId: string) => {
      if (!task) return
      
      setTask({
          ...task,
          subtasks: task.subtasks.map(s => s.id === subtaskId ? { ...s, is_completed: !s.is_completed } : s)
      })

      await toggleSubtask(subtaskId)
  }

  const handleDeleteSubtask = async (subtaskId: string) => {
      if (!task) return
      setTask({
          ...task,
          subtasks: task.subtasks.filter(s => s.id !== subtaskId)
      })
      await deleteSubtask(subtaskId)
  }

  // Comments
  const handleAddComment = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!task || !newComment.trim()) return

      // Optimistic comment
      const tempId = Math.random().toString()
      // We assume current user for now (UI only)
      const optimisticComment = {
          id: tempId,
          task_id: task.id,
          user_id: "me",
          content: newComment,
          created_at: new Date(),
          updated_at: new Date(),
          user: { name: "You", image: null }
      }

      setTask({ ...task, comments: [...task.comments, optimisticComment] })
      setNewComment("")

      const res = await createComment({ taskId: task.id, content: optimisticComment.content })
      if (res.success) {
          // Ideally fetch real comment to get correct ID and timestamp
           const refresh = await getTaskDetails(task.id)
           if (refresh.success) setTask(refresh.data)
      } else {
          toast.error("Failed to post comment")
      }
  }

  const handleLabelToggle = async (labelId: string) => {
      if (!task) return
      const isAttached = task.labels.some(l => l.id === labelId)
      
      // Optimistic
      if (isAttached) {
          setTask({ ...task, labels: task.labels.filter(l => l.id !== labelId) })
          await detachLabel(task.id, labelId)
      } else {
          const label = task.project_labels.find(l => l.id === labelId)
          if (label) {
              setTask({ ...task, labels: [...task.labels, label] })
              await attachLabel(task.id, labelId)
          }
      }
      router.refresh()
  }

  // Comments
  // ... existing code ...

  if (!isOpen) return null

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeSheet()}>
      <SheetContent className="w-full sm:max-w-xl p-0 shadow-2xl border-l-2 border-black flex flex-col bg-white">
        
        {loading || !task ? (
             <div className="flex items-center justify-center h-full">
                 <div className="animate-spin w-8 h-8 border-4 border-black border-t-transparent rounded-full" />
             </div>
        ) : (
            <>
                {/* HEADER */}
                <div className="p-6 border-b border-neutral-200 bg-neutral-50/50">
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <Input 
                            value={task.title}
                            onChange={(e) => setTask({ ...task, title: e.target.value })}
                            onBlur={(e) => handleTitleChange(e.target.value)}
                            className="text-2xl font-bold font-heading border-none shadow-none p-0 focus-visible:ring-0 bg-transparent h-auto w-full"
                        />
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                         {/* Priority */}
                         {/* ... existing code ... */}
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-7 text-xs border-black uppercase font-bold gap-1">
                                    <Flag className="w-3 h-3" />
                                    {task.priority}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                {["urgent", "high", "medium", "low", "none"].map(p => (
                                    <DropdownMenuItem key={p} onClick={() => handlePriorityChange(p)} className="uppercase text-xs">{p}</DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                         </DropdownMenu>

                         {/* Status Picker */}
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-7 text-xs border-black uppercase font-bold gap-1 bg-white hover:bg-neutral-100">
                                    <div className="w-2 h-2 rounded-full border border-black" style={{ backgroundColor: task.status.color || "#000000" }} />
                                    {task.status.name}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                {task.project_statuses?.map(status => (
                                    <DropdownMenuItem key={status.id} onClick={() => handleStatusChange(status.id)} className="gap-2">
                                        <div className="w-2 h-2 rounded-full border border-black" style={{ backgroundColor: status.color || "#000000" }} />
                                        {status.name}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                         </DropdownMenu>

                         {/* Assignee Picker */}
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-7 text-xs border-black uppercase font-bold gap-1 bg-white hover:bg-neutral-100 px-1">
                                    {task.assignee ? (
                                        <>
                                            <Avatar className="w-4 h-4 border border-black">
                                                <AvatarImage src={task.assignee.avatar_url || undefined} />
                                                <AvatarFallback className="text-[8px]">{task.assignee.name?.[0]}</AvatarFallback>
                                            </Avatar>
                                            <span className="max-w-[80px] truncate">{task.assignee.name}</span>
                                        </>
                                    ) : (
                                        <span className="text-muted-foreground">Unassigned</span>
                                    )}
                                    <ChevronDown className="w-3 h-3 opacity-50" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuItem onClick={() => handleAssigneeChange(null)}>
                                    Unassigned
                                </DropdownMenuItem>
                                {allUsers.map(user => (
                                    <DropdownMenuItem key={user.id} onClick={() => handleAssigneeChange(user.id)} className="gap-2">
                                        <Avatar className="w-4 h-4 border border-black">
                                            <AvatarImage src={user.avatar_url || undefined} />
                                            <AvatarFallback className="text-[8px]">{user.name?.[0]}</AvatarFallback>
                                        </Avatar>
                                        {user.name} ({user.email})
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                         </DropdownMenu>

                         {/* Due Date */}
                         <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">
                             <Calendar className="w-3 h-3 mr-1" />
                             {task.due_date ? new Date(task.due_date).toLocaleDateString() : "No Date"}
                         </Button>

                         {/* Labels Picker */}
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-black">
                                    <Tag className="w-3 h-3 mr-1" />
                                    Labels
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                {task.project_labels?.length === 0 && <div className="p-2 text-xs text-muted-foreground">No labels created in project settings</div>}
                                {task.project_labels?.map(label => {
                                    const isAttached = task.labels.some(l => l.id === label.id)
                                    return (
                                        <DropdownMenuItem key={label.id} onClick={() => handleLabelToggle(label.id)} className="gap-2 justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color || "#000000" }} />
                                                {label.name}
                                            </div>
                                            {isAttached && <Check className="w-3 h-3" />}
                                        </DropdownMenuItem>
                                    )
                                })}
                            </DropdownMenuContent>
                         </DropdownMenu>
                         
                         {/* Render Attached Labels */}
                         {task.labels.map(label => (
                             <Badge key={label.id} variant="outline" className="text-[10px] h-6 px-1.5 gap-1 border-neutral-300 bg-white">
                                 <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: label.color || "#000000" }} />
                                 {label.name}
                                 <X 
                                    className="w-3 h-3 cursor-pointer hover:text-red-500" 
                                    onClick={() => handleLabelToggle(label.id)}
                                 />
                             </Badge>
                         ))}

                        {/* Delete Task */}
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-red-500 ml-auto">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Task?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently delete "{task.title}" and all its subtasks and comments.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteTask} className="bg-red-500 hover:bg-red-600 border-black text-white">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* DESCRIPTION */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                Description
                            </h3>
                            <Textarea 
                                value={task.description || ""}
                                onChange={(e) => setTask({ ...task, description: e.target.value })}
                                onBlur={(e) => handleDescriptionChange(e.target.value)}
                                placeholder="Add a description..."
                                className="min-h-[100px] border-2 border-transparent focus:border-black resize-none bg-neutral-50 focus:bg-white transition-all text-sm"
                            />
                        </div>

                        {/* SUBTASKS */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                    Subtasks
                                    <Badge variant="secondary" className="text-[10px] h-5 px-1.5">{task.subtasks.filter(s => s.is_completed).length}/{task.subtasks.length}</Badge>
                                </h3>
                            </div>
                            
                            <div className="space-y-1">
                                {task.subtasks.map(subtask => (
                                    <div key={subtask.id} className="group flex items-center gap-3 p-2 hover:bg-neutral-50 rounded-md transition-colors">
                                        <div 
                                            onClick={() => handleToggleSubtask(subtask.id)}
                                            className={cn(
                                                "w-5 h-5 rounded border-2 border-black flex items-center justify-center cursor-pointer transition-all",
                                                subtask.is_completed ? "bg-black text-white" : "bg-white hover:bg-neutral-200"
                                            )}
                                        >
                                            {subtask.is_completed && <Check className="w-3 h-3" />}
                                        </div>
                                        <span className={cn(
                                            "flex-1 text-sm font-medium transition-all",
                                            subtask.is_completed && "text-muted-foreground line-through decoration-2"
                                        )}>
                                            {subtask.title}
                                        </span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500" onClick={() => handleDeleteSubtask(subtask.id)}>
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
                                <Plus className="w-4 h-4 text-muted-foreground ml-2" />
                                <Input 
                                    value={newSubtask}
                                    onChange={(e) => setNewSubtask(e.target.value)}
                                    placeholder="Add subtask..."
                                    className="border-none shadow-none focus-visible:ring-0 px-0 h-9"
                                />
                            </form>
                        </div>

                        <Separator />

                        {/* COMMENTS */}
                        <div className="space-y-4">
                             <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                Activity
                                <MessageSquare className="w-3 h-3" />
                            </h3>

                            <div className="space-y-4">
                                {task.comments.length === 0 ? (
                                    <div className="text-center py-4">
                                        <p className="text-xs text-muted-foreground italic">No comments yet. Start the conversation.</p>
                                    </div>
                                ) : (
                                    task.comments.map(comment => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center shrink-0 border border-black overflow-hidden">
                                                {comment.user.image ? (
                                                    <img src={comment.user.image} alt={comment.user.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-xs font-bold">{comment.user.name?.[0]?.toUpperCase() || "?"}</span>
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold">{comment.user.name}</span>
                                                    <span className="text-[10px] text-muted-foreground">{new Date(comment.created_at).toLocaleString()}</span>
                                                </div>
                                            <div className="text-sm bg-neutral-50 p-2 rounded-md rounded-tl-none border border-neutral-200 group/comment relative pr-8">
                                                    {comment.content}
                                                    {/* Simple delete for own comments (assuming 'You' matches logic, ideally check ID) */}
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="h-4 w-4 absolute top-1 right-1 opacity-0 group-hover/comment:opacity-100 text-neutral-400 hover:text-red-500"
                                                        onClick={() => handleDeleteComment(comment.id)}
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </ScrollArea>

                {/* FOOTER INPUT */}
                <div className="p-4 border-t border-neutral-200 bg-white">
                    <form onSubmit={handleAddComment} className="flex gap-2 relative">
                        <Textarea 
                             value={newComment}
                             onChange={(e) => setNewComment(e.target.value)}
                             placeholder="Write a comment..."
                             className="min-h-[40px] max-h-[120px] pr-12 resize-none"
                             onKeyDown={(e) => {
                                 if (e.key === 'Enter' && !e.shiftKey) {
                                     e.preventDefault()
                                     handleAddComment(e)
                                 }
                             }}
                        />
                        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-2 bottom-2 h-7 w-7">
                            <Send className="w-3 h-3" />
                        </Button>
                    </form>
                </div>
            </>
        )}
      </SheetContent>
    </Sheet>
  )
}
