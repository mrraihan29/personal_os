/**
 * Knowledge Base Queries
 * 
 * Read-only data fetching for knowledge base.
 * Per Phase 4 Implementation Plan - Section 7.1
 */

import { db } from '@/lib/db';
import { 
  kbPages, 
  kbBlocks, 
  kbTags, 
  kbPageTags,
  type KBPage,
  type KBBlock,
  type KBTag,
} from '@/lib/db/schema';
import { eq, and, ilike, sql, desc, asc, isNull } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface PageTreeNode extends KBPage {
  children: PageTreeNode[];
}

export interface PageWithBlocks extends KBPage {
  blocks: KBBlock[];
  tags: KBTag[];
}

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  icon: string | null;
  snippet: string;
  relevance: number;
}

// ============================================
// PAGE QUERIES
// ============================================

/**
 * Get page tree (nested structure)
 */
export async function getPageTree(): Promise<PageTreeNode[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Fetch all pages
  const pages = await db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.user_id, session.id),
      eq(kbPages.is_archived, false)
    ))
    .orderBy(asc(kbPages.sort_order));

  // Build tree structure
  const pageMap = new Map<string, PageTreeNode>();
  const roots: PageTreeNode[] = [];

  // First pass: create nodes
  for (const page of pages) {
    pageMap.set(page.id, { ...page, children: [] });
  }

  // Second pass: build tree
  for (const page of pages) {
    const node = pageMap.get(page.id)!;
    if (page.parent_id) {
      const parent = pageMap.get(page.parent_id);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  }

  return roots;
}

/**
 * Get a single page with blocks and tags
 */
export async function getPage(slug: string): Promise<PageWithBlocks | null> {
  const session = await getCurrentSession();
  if (!session) {
    return null;
  }

  // Get page
  const pageResult = await db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.slug, slug),
      eq(kbPages.user_id, session.id)
    ))
    .limit(1);

  if (pageResult.length === 0) {
    return null;
  }

  const page = pageResult[0];

  // Get blocks
  const blocks = await db
    .select()
    .from(kbBlocks)
    .where(eq(kbBlocks.page_id, page.id))
    .orderBy(asc(kbBlocks.sort_order));

  // Get tags
  const tagJunctions = await db
    .select({ tag_id: kbPageTags.tag_id })
    .from(kbPageTags)
    .where(eq(kbPageTags.page_id, page.id));

  const tags: KBTag[] = [];
  for (const junction of tagJunctions) {
    const tag = await db
      .select()
      .from(kbTags)
      .where(eq(kbTags.id, junction.tag_id))
      .limit(1);
    if (tag.length > 0) {
      tags.push(tag[0]);
    }
  }

  return {
    ...page,
    blocks,
    tags,
  };
}

/**
 * Get page by ID
 */
export async function getPageById(pageId: string): Promise<KBPage | null> {
  const session = await getCurrentSession();
  if (!session) {
    return null;
  }

  const result = await db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.id, pageId),
      eq(kbPages.user_id, session.id)
    ))
    .limit(1);

  return result[0] ?? null;
}

/**
 * Search pages (full-text search)
 * Per Sequence Diagram 9
 */
export async function searchPages(query: string): Promise<SearchResult[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  if (!query.trim()) {
    return [];
  }

  // Simple search using ILIKE for title
  // For production, use PostgreSQL ts_vector/ts_query for better full-text search
  const pages = await db
    .select({
      id: kbPages.id,
      title: kbPages.title,
      slug: kbPages.slug,
      icon: kbPages.icon,
    })
    .from(kbPages)
    .where(and(
      eq(kbPages.user_id, session.id),
      eq(kbPages.is_archived, false),
      ilike(kbPages.title, `%${query}%`)
    ))
    .limit(20);

  // Search in blocks content as well
  const blockMatches = await db
    .select({
      page_id: kbBlocks.page_id,
      content: kbBlocks.content,
    })
    .from(kbBlocks)
    .innerJoin(kbPages, eq(kbBlocks.page_id, kbPages.id))
    .where(and(
      eq(kbPages.user_id, session.id),
      eq(kbPages.is_archived, false),
      sql`${kbBlocks.content}::text ILIKE ${`%${query}%`}`
    ))
    .limit(20);

  // Combine results
  const resultMap = new Map<string, SearchResult>();

  for (const page of pages) {
    resultMap.set(page.id, {
      id: page.id,
      title: page.title,
      slug: page.slug,
      icon: page.icon,
      snippet: page.title,
      relevance: 1,
    });
  }

  for (const block of blockMatches) {
    if (!resultMap.has(block.page_id)) {
      const page = await db
        .select({ title: kbPages.title, slug: kbPages.slug, icon: kbPages.icon })
        .from(kbPages)
        .where(eq(kbPages.id, block.page_id))
        .limit(1);

      if (page.length > 0) {
        const contentStr = JSON.stringify(block.content);
        const snippet = extractSnippet(contentStr, query);
        
        resultMap.set(block.page_id, {
          id: block.page_id,
          title: page[0].title,
          slug: page[0].slug,
          icon: page[0].icon,
          snippet,
          relevance: 0.8, // Block match ranks lower
        });
      }
    }
  }

  return Array.from(resultMap.values())
    .sort((a, b) => b.relevance - a.relevance);
}

/**
 * Extract snippet around search term
 */
export function extractSnippet(content: string, query: string): string {
  const lowerContent = content.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const index = lowerContent.indexOf(lowerQuery);
  
  if (index === -1) {
    return content.slice(0, 100);
  }

  const start = Math.max(0, index - 30);
  const end = Math.min(content.length, index + query.length + 70);
  
  let snippet = content.slice(start, end);
  if (start > 0) snippet = '...' + snippet;
  if (end < content.length) snippet = snippet + '...';
  
  return snippet;
}

/**
 * Get recent pages
 */
export async function getRecentPages(limit: number = 5): Promise<KBPage[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.user_id, session.id),
      eq(kbPages.is_archived, false)
    ))
    .orderBy(desc(kbPages.updated_at))
    .limit(limit);
}

/**
 * Get favorite pages
 */
export async function getFavoritePages(): Promise<KBPage[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(kbPages)
    .where(and(
      eq(kbPages.user_id, session.id),
      eq(kbPages.is_favorite, true),
      eq(kbPages.is_archived, false)
    ))
    .orderBy(asc(kbPages.sort_order));
}

/**
 * Get all tags for current user
 */
export async function getTags(): Promise<KBTag[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(kbTags)
    .where(eq(kbTags.user_id, session.id))
    .orderBy(asc(kbTags.name));
}
