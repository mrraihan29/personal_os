"use client"

import { AppShell } from "@/components/layout/shell"
import { PageTree, Page } from "@/components/knowledge/page-tree"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, FileText, Clock, Tag } from "lucide-react"
import Link from "next/link"

// Mock Data
const MOCK_PAGES: Page[] = [
  { 
    id: "p1", 
    title: "Project Alpha Ideas", 
    slug: "project-alpha",
    children: [
      { id: "p1a", title: "Brainstorm Notes", slug: "project-alpha/brainstorm" },
      { id: "p1b", title: "Meeting 2026-01-15", slug: "project-alpha/meeting-01" },
    ]
  },
  { id: "p2", title: "Grocery List", slug: "grocery-list" },
  { id: "p3", title: "Travel Plans", slug: "travel-plans" },
  { id: "p4", title: "Learning Resources", slug: "learning-resources" },
]

const RECENT_PAGES = [
  { id: "p1", title: "Project Alpha Ideas", updatedAt: "2 hours ago" },
  { id: "p2", title: "Grocery List", updatedAt: "Yesterday" },
  { id: "p1a", title: "Brainstorm Notes", updatedAt: "3 days ago" },
]

export default function KnowledgePage() {
  return (
    <AppShell>
      <div className="flex gap-6 h-[calc(100vh-8rem)]">
        {/* SIDEBAR / PAGE TREE */}
        <aside className="w-[280px] flex-shrink-0 border-thick border-black bg-white overflow-y-auto">
          <div className="p-4 border-b-thick border-black bg-black text-white">
            <h2 className="font-heading font-bold text-lg">KNOWLEDGE BASE</h2>
          </div>
          <PageTree pages={MOCK_PAGES} />
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto">
          {/* HEADER */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-heading font-bold tracking-tight">KNOWLEDGE</h1>
              <p className="text-muted-foreground font-mono text-sm">{MOCK_PAGES.length} Pages</p>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> New Page
            </Button>
          </div>

          {/* RECENT PAGES */}
          <div className="mb-8">
            <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" /> RECENTLY EDITED
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {RECENT_PAGES.map((page) => (
                <Link key={page.id} href={`/knowledge/${page.id}`}>
                  <Card className="hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-black text-white">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-sm">{page.title}</h3>
                          <p className="text-xs text-muted-foreground font-mono mt-1">
                            {page.updatedAt}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* ALL PAGES LIST */}
          <div>
            <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" /> ALL PAGES
            </h2>
            <div className="border-thick border-black bg-white shadow-hard">
              {MOCK_PAGES.map((page, idx) => (
                <Link 
                  key={page.id} 
                  href={`/knowledge/${page.slug}`}
                  className={`flex items-center gap-4 p-4 border-b-2 border-black last:border-0 hover:bg-accent transition-colors ${idx % 2 === 1 ? 'bg-muted/30' : ''}`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="font-bold">{page.title}</span>
                  {page.children && (
                    <span className="text-xs font-mono text-muted-foreground ml-auto">
                      {page.children.length} sub-pages
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>
    </AppShell>
  )
}
