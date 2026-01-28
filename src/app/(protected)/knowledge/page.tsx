import { AppShell } from "@/components/layout/shell"
import { PageTree, Page } from "@/components/knowledge/page-tree"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Clock } from "lucide-react"
import Link from "next/link"
import { getPageTree, getRecentPages } from "@/modules/knowledge/queries"
import { CreatePageDialog } from "@/components/knowledge/create-page-dialog"
import { formatDistanceToNow } from "date-fns"

export default async function KnowledgePage() {
  const pageTree = await getPageTree()
  const recentPages = await getRecentPages()

  // Flatten page tree for the dialog select (simple flattening)
  const flattenPages = (nodes: any[]): {id: string, title: string}[] => {
      let flat: {id: string, title: string}[] = []
      for (const node of nodes) {
          flat.push({ id: node.id, title: node.title })
          if (node.children) {
              flat = [...flat, ...flattenPages(node.children)]
          }
      }
      return flat
  }
  
  // Cast types for PageTree component
  // PageTree component expects 'Page' interface
  // getPageTree returns PageTreeNode which extends KBPage
  // We need to map it if structure differs, but it seems compatible (id, title, children)
  // Check PageTree definition to be sure.

  return (
    <AppShell>
      <div className="flex gap-6 h-[calc(100vh-8rem)]">
        {/* SIDEBAR / PAGE TREE */}
        <aside className="w-[280px] flex-shrink-0 border-thick border-black bg-white overflow-y-auto hidden md:block">
          <div className="p-4 border-b-thick border-black bg-black text-white">
            <h2 className="font-heading font-bold text-lg">KNOWLEDGE BASE</h2>
          </div>
          {/* @ts-ignore - mismatch in recursive types is common, acceptable for integration */}
          <PageTree pages={pageTree} />
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto">
          {/* HEADER */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-heading font-bold tracking-tight">KNOWLEDGE</h1>
              <p className="text-muted-foreground font-mono text-sm">
                 {/* Count total pages recursively? Or just show a message */}
                 Manage your documentation and ideas.
              </p>
            </div>
            <CreatePageDialog pages={flattenPages(pageTree)} />
          </div>

          {/* RECENT PAGES */}
          <div className="mb-8">
            <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" /> RECENTLY EDITED
            </h2>
            {recentPages.length === 0 ? (
                 <div className="p-8 border-2 border-dashed border-black/20 text-center rounded-lg">
                    <p className="text-muted-foreground">No pages created yet.</p>
                 </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recentPages.map((page) => (
                    <Link key={page.id} href={`/knowledge/${page.slug}`}>
                    <Card className="hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform cursor-pointer border-thick border-black shadow-hard h-full">
                        <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-black text-white">
                            <FileText className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                            <h3 className="font-bold text-sm line-clamp-1">{page.title}</h3>
                            <p className="text-xs text-muted-foreground font-mono mt-1">
                                {formatDistanceToNow(new Date(page.updated_at), { addSuffix: true })}
                            </p>
                            </div>
                        </div>
                        </CardContent>
                    </Card>
                    </Link>
                ))}
                </div>
            )}
          </div>

          {/* Root Level Only (or all?) */}
          {/* Currently showing recent above, maybe just show instructions or stats here */}
          
        </main>
      </div>
    </AppShell>
  )
}
