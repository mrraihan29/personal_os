"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Heading1, 
  Heading2, 
  Heading3, 
  List, 
  ListOrdered, 
  CheckSquare, 
  Quote, 
  Code, 
  Minus,
  GripVertical,
  Plus,
  Trash2
} from "lucide-react"
import { Button } from "@/components/ui/button"

// Block types per Spec-06
type BlockType = 
  | "paragraph" 
  | "heading1" 
  | "heading2" 
  | "heading3" 
  | "bulletList" 
  | "numberedList" 
  | "todo" 
  | "quote" 
  | "code" 
  | "divider"

interface Block {
  id: string
  type: BlockType
  content: string
  checked?: boolean // for todo items
}

interface EditorProps {
  initialBlocks?: Block[]
  onChange?: (blocks: Block[]) => void
  className?: string
}

// Generate unique ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

// Default blocks for demo
const defaultBlocks: Block[] = [
  { id: "1", type: "heading1", content: "Project Alpha Ideas" },
  { id: "2", type: "paragraph", content: "This is a fully functional block-based editor following the Neo-Brutalist design system. Each block can be edited, reordered, and styled." },
  { id: "3", type: "heading2", content: "Key Features" },
  { id: "4", type: "bulletList", content: "Block-based editing (Notion-style)" },
  { id: "5", type: "bulletList", content: "Slash commands for quick block insertion" },
  { id: "6", type: "bulletList", content: "Drag and drop reordering" },
  { id: "7", type: "bulletList", content: "Auto-save functionality" },
  { id: "8", type: "quote", content: "Your second brain, built with Neo-Brutalist principles." },
  { id: "9", type: "heading2", content: "Todo List" },
  { id: "10", type: "todo", content: "Setup block editor", checked: true },
  { id: "11", type: "todo", content: "Add custom block styles", checked: true },
  { id: "12", type: "todo", content: "Implement auto-save", checked: false },
  { id: "13", type: "code", content: "function greet(name: string) {\n  return `Hello, ${name}!`;\n}" },
  { id: "14", type: "divider", content: "" },
  { id: "15", type: "paragraph", content: "Type / for commands..." },
]

// Slash menu items
const slashMenuItems: { type: BlockType; label: string; icon: React.ReactNode }[] = [
  { type: "paragraph", label: "Paragraph", icon: <span className="font-bold">¶</span> },
  { type: "heading1", label: "Heading 1", icon: <Heading1 className="w-4 h-4" /> },
  { type: "heading2", label: "Heading 2", icon: <Heading2 className="w-4 h-4" /> },
  { type: "heading3", label: "Heading 3", icon: <Heading3 className="w-4 h-4" /> },
  { type: "bulletList", label: "Bullet List", icon: <List className="w-4 h-4" /> },
  { type: "numberedList", label: "Numbered List", icon: <ListOrdered className="w-4 h-4" /> },
  { type: "todo", label: "Todo", icon: <CheckSquare className="w-4 h-4" /> },
  { type: "quote", label: "Quote", icon: <Quote className="w-4 h-4" /> },
  { type: "code", label: "Code Block", icon: <Code className="w-4 h-4" /> },
  { type: "divider", label: "Divider", icon: <Minus className="w-4 h-4" /> },
]

export function Editor({ initialBlocks = defaultBlocks, onChange, className }: EditorProps) {
  const [blocks, setBlocks] = React.useState<Block[]>(initialBlocks)
  const [activeBlockId, setActiveBlockId] = React.useState<string | null>(null)
  const [showSlashMenu, setShowSlashMenu] = React.useState(false)
  const [slashMenuBlockId, setSlashMenuBlockId] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null)
  const saveTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  // Auto-save with debounce (1 second)
  React.useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      setIsSaving(true)
      // Simulate save operation
      setTimeout(() => {
        onChange?.(blocks)
        setIsSaving(false)
        setLastSaved(new Date())
      }, 300)
    }, 1000)
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [blocks, onChange])

  // Update block content
  const updateBlock = (id: string, content: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content } : b))
  }

  // Toggle todo
  const toggleTodo = (id: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, checked: !b.checked } : b))
  }

  // Add new block after current
  const addBlock = (afterId: string, type: BlockType = "paragraph") => {
    const newBlock: Block = { id: generateId(), type, content: "", checked: type === "todo" ? false : undefined }
    const index = blocks.findIndex(b => b.id === afterId)
    const newBlocks = [...blocks]
    newBlocks.splice(index + 1, 0, newBlock)
    setBlocks(newBlocks)
    setShowSlashMenu(false)
    setTimeout(() => setActiveBlockId(newBlock.id), 50)
  }

  // Delete block
  const deleteBlock = (id: string) => {
    if (blocks.length === 1) return // Keep at least one block
    const index = blocks.findIndex(b => b.id === id)
    setBlocks(blocks.filter(b => b.id !== id))
    if (index > 0) {
      setActiveBlockId(blocks[index - 1].id)
    }
  }

  // Change block type
  const changeBlockType = (id: string, type: BlockType) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, type, checked: type === "todo" ? false : undefined } : b))
    setShowSlashMenu(false)
  }

  // Handle key press in block
  const handleKeyDown = (e: React.KeyboardEvent, block: Block) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      addBlock(block.id)
    }
    if (e.key === "Backspace" && block.content === "") {
      e.preventDefault()
      deleteBlock(block.id)
    }
    if (e.key === "/" && block.content === "") {
      setShowSlashMenu(true)
      setSlashMenuBlockId(block.id)
    }
    if (e.key === "Escape") {
      setShowSlashMenu(false)
    }
  }

  // Render block based on type
  const renderBlock = (block: Block) => {
    const baseInputClass = "w-full bg-transparent border-0 outline-none resize-none"
    
    switch (block.type) {
      case "heading1":
        return (
          <input
            type="text"
            value={block.content}
            onChange={(e) => updateBlock(block.id, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, block)}
            onFocus={() => setActiveBlockId(block.id)}
            className={cn(baseInputClass, "font-heading font-bold text-3xl")}
            placeholder="Heading 1"
          />
        )
      case "heading2":
        return (
          <input
            type="text"
            value={block.content}
            onChange={(e) => updateBlock(block.id, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, block)}
            onFocus={() => setActiveBlockId(block.id)}
            className={cn(baseInputClass, "font-heading font-bold text-2xl")}
            placeholder="Heading 2"
          />
        )
      case "heading3":
        return (
          <input
            type="text"
            value={block.content}
            onChange={(e) => updateBlock(block.id, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, block)}
            onFocus={() => setActiveBlockId(block.id)}
            className={cn(baseInputClass, "font-heading font-bold text-xl")}
            placeholder="Heading 3"
          />
        )
      case "bulletList":
        return (
          <div className="flex items-start gap-2">
            <span className="mt-0.5 font-bold">•</span>
            <input
              type="text"
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, block)}
              onFocus={() => setActiveBlockId(block.id)}
              className={cn(baseInputClass, "flex-1")}
              placeholder="List item"
            />
          </div>
        )
      case "numberedList":
        const index = blocks.filter(b => b.type === "numberedList").findIndex(b => b.id === block.id) + 1
        return (
          <div className="flex items-start gap-2">
            <span className="mt-0.5 font-mono">{index}.</span>
            <input
              type="text"
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, block)}
              onFocus={() => setActiveBlockId(block.id)}
              className={cn(baseInputClass, "flex-1")}
              placeholder="List item"
            />
          </div>
        )
      case "todo":
        return (
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={block.checked}
              onChange={() => toggleTodo(block.id)}
              className="mt-1 w-5 h-5 border-2 border-black rounded-none accent-primary cursor-pointer"
            />
            <input
              type="text"
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, block)}
              onFocus={() => setActiveBlockId(block.id)}
              className={cn(baseInputClass, "flex-1", block.checked && "line-through opacity-50")}
              placeholder="Todo item"
            />
          </label>
        )
      case "quote":
        return (
          <div className="border-l-4 border-black pl-4 bg-muted/30 -ml-4 py-1">
            <input
              type="text"
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, block)}
              onFocus={() => setActiveBlockId(block.id)}
              className={cn(baseInputClass, "italic bg-transparent")}
              placeholder="Quote"
            />
          </div>
        )
      case "code":
        return (
          <div className="bg-black text-white p-4 -mx-2 font-mono text-sm">
            <textarea
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, block)}
              onFocus={() => setActiveBlockId(block.id)}
              className="w-full bg-transparent border-0 outline-none resize-none min-h-[60px] font-mono"
              placeholder="// Code here..."
              rows={block.content.split("\n").length}
            />
          </div>
        )
      case "divider":
        return <hr className="border-t-2 border-black my-2" />
      default: // paragraph
        return (
          <input
            type="text"
            value={block.content}
            onChange={(e) => updateBlock(block.id, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, block)}
            onFocus={() => setActiveBlockId(block.id)}
            className={cn(baseInputClass)}
            placeholder="Type something..."
          />
        )
    }
  }

  return (
    <div className={cn("border-thick border-black bg-white shadow-hard", className)}>
      {/* TOOLBAR */}
      <div className="flex items-center gap-2 p-4 border-b-2 border-black bg-muted/20">
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Bold className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Italic className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Strikethrough className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-black mx-2" />
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Heading1 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Heading2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <Heading3 className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-black mx-2" />
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <List className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <ListOrdered className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-black hover:text-white">
          <CheckSquare className="w-4 h-4" />
        </Button>
        
        {/* Save Status */}
        <div className="ml-auto flex items-center gap-2 text-xs font-mono text-muted-foreground">
          {isSaving ? (
            <>
              <span className="w-2 h-2 bg-secondary rounded-full animate-pulse" />
              Saving...
            </>
          ) : lastSaved ? (
            <>
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              Saved at {lastSaved.toLocaleTimeString()}
            </>
          ) : null}
        </div>
      </div>

      {/* BLOCKS */}
      <div className="p-6 min-h-[500px] space-y-1">
        {blocks.map((block) => (
          <div 
            key={block.id}
            className={cn(
              "group relative flex items-start gap-2 py-1 px-2 -mx-2 transition-colors",
              activeBlockId === block.id && "bg-accent/20"
            )}
          >
            {/* Drag Handle */}
            <button 
              className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-1 cursor-grab hover:bg-muted transition-opacity"
              title="Drag to reorder"
            >
              <GripVertical className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Block Content */}
            <div className="flex-1 min-w-0">
              {renderBlock(block)}
            </div>

            {/* Actions */}
            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
              <button 
                onClick={() => addBlock(block.id)}
                className="p-1 hover:bg-muted"
                title="Add block below"
              >
                <Plus className="w-4 h-4 text-muted-foreground" />
              </button>
              <button 
                onClick={() => deleteBlock(block.id)}
                className="p-1 hover:bg-danger/20"
                title="Delete block"
              >
                <Trash2 className="w-4 h-4 text-danger" />
              </button>
            </div>

            {/* Slash Menu */}
            {showSlashMenu && slashMenuBlockId === block.id && (
              <div className="absolute left-10 top-full z-50 w-56 bg-white border-thick border-black shadow-hard">
                <div className="p-2 border-b-2 border-black bg-muted/30">
                  <span className="text-xs font-bold uppercase">Insert Block</span>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {slashMenuItems.map((item) => (
                    <button
                      key={item.type}
                      onClick={() => changeBlockType(block.id, item.type)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent text-left text-sm"
                    >
                      <span className="w-6 h-6 flex items-center justify-center bg-muted border border-black">
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        
        {/* Add block at end */}
        <button 
          onClick={() => addBlock(blocks[blocks.length - 1].id)}
          className="flex items-center gap-2 py-2 px-2 -mx-2 text-muted-foreground hover:bg-muted hover:text-black transition-colors w-full text-left text-sm"
        >
          <Plus className="w-4 h-4" />
          Add a block
        </button>
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between px-6 py-3 border-t-2 border-black bg-muted/20">
        <span className="text-xs text-muted-foreground font-mono">
          {blocks.length} block{blocks.length !== 1 ? "s" : ""}
        </span>
        <span className="text-xs text-muted-foreground">
          Type <code className="bg-muted px-1 py-0.5 font-mono border border-black">/</code> for commands
        </span>
      </div>
    </div>
  )
}
