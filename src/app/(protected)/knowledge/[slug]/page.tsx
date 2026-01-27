"use client"

import { AppShell } from "@/components/layout/shell"
import { Editor } from "@/components/knowledge/editor"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Tag, MoreHorizontal, Star, Share2 } from "lucide-react"
import Link from "next/link"

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function KnowledgeEditorPage({ params }: PageProps) {
  const { slug } = await params

  return (
    <AppShell>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/knowledge">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-heading font-bold tracking-tight">
                Project Alpha Ideas
              </h1>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Star className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono text-muted-foreground">
                HOME {">"} KNOWLEDGE {">"} PROJECT ALPHA
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Badge variant="outline" className="text-xs">
              <Tag className="w-3 h-3 mr-1" /> Project
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Tag className="w-3 h-3 mr-1" /> Ideas
            </Badge>
          </div>
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-1" /> Share
          </Button>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* EDITOR */}
      <Editor />

      {/* FOOTER */}
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground font-mono">
        <span>Last saved: Just now</span>
        <span>Created: Jan 15, 2026 • Modified: Jan 27, 2026</span>
      </div>
    </AppShell>
  )
}
