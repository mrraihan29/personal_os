/**
 * Knowledge Base Server Actions
 * 
 * Implements CRUD operations for pages, blocks, and tags.
 * Per Phase 4 Implementation Plan - Section 7.1
 */

'use server';

import { revalidatePath } from 'next/cache';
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
import { eq, and, ilike, sql, desc, asc } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';
import {
  createPageSchema,
  updatePageSchema,
  movePageSchema,
  saveBlocksSchema,
  createTagSchema,
  type CreatePageInput,
  type UpdatePageInput,
  type MovePageInput,
  type SaveBlocksInput,
  type CreateTagInput,
} from '@/lib/validation/knowledge';

// Action result type
export type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate URL-safe slug from title
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

/**
 * Ensure unique slug for user
 */
async function ensureUniqueSlug(userId: string, baseSlug: string, excludeId?: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;
  
  while (true) {
    const existing = await db
      .select({ id: kbPages.id })
      .from(kbPages)
      .where(and(
        eq(kbPages.user_id, userId),
        eq(kbPages.slug, slug),
        excludeId ? sql`${kbPages.id} != ${excludeId}` : undefined
      ))
      .limit(1);

    if (existing.length === 0) {
      return slug;
    }
    
    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

// ============================================
// PAGES CRUD
// ============================================

/**
 * Create a new page
 */
export async function createPage(input: CreatePageInput): Promise<ActionResult<KBPage>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createPageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const baseSlug = generateSlug(parsed.data.title);
    const slug = await ensureUniqueSlug(session.id, baseSlug);

    // Get max sort order for parent
    const parentId = parsed.data.parentId ?? null;
    const maxOrderResult = await db
      .select({ max: kbPages.sort_order })
      .from(kbPages)
      .where(and(
        eq(kbPages.user_id, session.id),
        parentId ? eq(kbPages.parent_id, parentId) : sql`${kbPages.parent_id} IS NULL`
      ))
      .orderBy(desc(kbPages.sort_order))
      .limit(1);

    const sortOrder = (maxOrderResult[0]?.max ?? -1) + 1;

    const [page] = await db
      .insert(kbPages)
      .values({
        user_id: session.id,
        parent_id: parentId,
        title: parsed.data.title,
        slug,
        icon: parsed.data.icon ?? null,
        sort_order: sortOrder,
      })
      .returning();

    revalidatePath('/knowledge');
    return { success: true, data: page };
  } catch (error) {
    console.error('[createPage] Error:', error);
    return { success: false, error: 'Failed to create page' };
  }
}

/**
 * Update an existing page
 */
export async function updatePage(
  pageId: string, 
  input: UpdatePageInput
): Promise<ActionResult<KBPage>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updatePageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: kbPages.user_id, slug: kbPages.slug })
      .from(kbPages)
      .where(eq(kbPages.id, pageId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Page not found' };
    }

    // If title changed, update slug
    let newSlug: string | undefined;
    if (parsed.data.title) {
      const baseSlug = generateSlug(parsed.data.title);
      newSlug = await ensureUniqueSlug(session.id, baseSlug, pageId);
    }

    const [updated] = await db
      .update(kbPages)
      .set({
        ...parsed.data,
        slug: newSlug ?? existing[0].slug,
        updated_at: new Date(),
      })
      .where(eq(kbPages.id, pageId))
      .returning();

    revalidatePath('/knowledge');
    revalidatePath(`/knowledge/${updated.slug}`);
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updatePage] Error:', error);
    return { success: false, error: 'Failed to update page' };
  }
}

/**
 * Delete a page (cascades to blocks and child pages)
 */
export async function deletePage(pageId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: kbPages.user_id })
      .from(kbPages)
      .where(eq(kbPages.id, pageId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Page not found' };
    }

    await db.delete(kbPages).where(eq(kbPages.id, pageId));

    revalidatePath('/knowledge');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deletePage] Error:', error);
    return { success: false, error: 'Failed to delete page' };
  }
}

/**
 * Move a page to a new parent
 */
export async function movePage(input: MovePageInput): Promise<ActionResult<KBPage>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = movePageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: kbPages.user_id })
      .from(kbPages)
      .where(eq(kbPages.id, parsed.data.pageId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Page not found' };
    }

    // Prevent circular reference
    if (parsed.data.parentId === parsed.data.pageId) {
      return { success: false, error: 'Cannot move page into itself' };
    }

    const [updated] = await db
      .update(kbPages)
      .set({
        parent_id: parsed.data.parentId,
        sort_order: parsed.data.sortOrder,
        updated_at: new Date(),
      })
      .where(eq(kbPages.id, parsed.data.pageId))
      .returning();

    revalidatePath('/knowledge');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[movePage] Error:', error);
    return { success: false, error: 'Failed to move page' };
  }
}

// ============================================
// BLOCKS (Per Sequence Diagram 5)
// ============================================

/**
 * Save blocks for a page (bulk upsert - delete all then insert)
 */
export async function saveBlocks(input: SaveBlocksInput): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = saveBlocksSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify page ownership
    const page = await db
      .select({ user_id: kbPages.user_id })
      .from(kbPages)
      .where(eq(kbPages.id, parsed.data.pageId))
      .limit(1);

    if (page.length === 0 || page[0].user_id !== session.id) {
      return { success: false, error: 'Page not found' };
    }

    // Transaction: Delete existing blocks and insert new ones
    await db.transaction(async (tx) => {
      // Delete all existing blocks
      await tx.delete(kbBlocks).where(eq(kbBlocks.page_id, parsed.data.pageId));

      // Insert new blocks
      if (parsed.data.blocks.length > 0) {
        await tx.insert(kbBlocks).values(
          parsed.data.blocks.map((block, index) => ({
            id: block.id,
            page_id: parsed.data.pageId,
            type: block.type,
            content: block.content,
            sort_order: block.sortOrder ?? index,
          }))
        );
      }

      // Update page timestamp
      await tx
        .update(kbPages)
        .set({ updated_at: new Date() })
        .where(eq(kbPages.id, parsed.data.pageId));
    });

    const pageSlug = await db
      .select({ slug: kbPages.slug })
      .from(kbPages)
      .where(eq(kbPages.id, parsed.data.pageId))
      .limit(1);

    revalidatePath(`/knowledge/${pageSlug[0]?.slug}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[saveBlocks] Error:', error);
    return { success: false, error: 'Failed to save blocks' };
  }
}

// ============================================
// TAGS
// ============================================

/**
 * Create a tag
 */
export async function createTag(input: CreateTagInput): Promise<ActionResult<KBTag>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createTagSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    const [tag] = await db
      .insert(kbTags)
      .values({
        user_id: session.id,
        name: parsed.data.name,
        color: parsed.data.color,
      })
      .returning();

    revalidatePath('/knowledge');
    return { success: true, data: tag };
  } catch (error) {
    console.error('[createTag] Error:', error);
    return { success: false, error: 'Failed to create tag' };
  }
}

/**
 * Delete a tag
 */
export async function deleteTag(tagId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: kbTags.user_id })
      .from(kbTags)
      .where(eq(kbTags.id, tagId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Tag not found' };
    }

    await db.delete(kbTags).where(eq(kbTags.id, tagId));

    revalidatePath('/knowledge');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteTag] Error:', error);
    return { success: false, error: 'Failed to delete tag' };
  }
}

/**
 * Attach a tag to a page
 */
export async function attachTag(pageId: string, tagId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify page ownership
    const page = await db
      .select({ user_id: kbPages.user_id })
      .from(kbPages)
      .where(eq(kbPages.id, pageId))
      .limit(1);

    if (page.length === 0 || page[0].user_id !== session.id) {
      return { success: false, error: 'Page not found' };
    }

    // Check if already attached
    const existing = await db
      .select()
      .from(kbPageTags)
      .where(and(
        eq(kbPageTags.page_id, pageId),
        eq(kbPageTags.tag_id, tagId)
      ))
      .limit(1);

    if (existing.length > 0) {
      return { success: true, data: undefined }; // Already attached
    }

    await db.insert(kbPageTags).values({
      page_id: pageId,
      tag_id: tagId,
    });

    revalidatePath('/knowledge');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[attachTag] Error:', error);
    return { success: false, error: 'Failed to attach tag' };
  }
}

/**
 * Detach a tag from a page
 */
export async function detachTag(pageId: string, tagId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    await db
      .delete(kbPageTags)
      .where(and(
        eq(kbPageTags.page_id, pageId),
        eq(kbPageTags.tag_id, tagId)
      ));

    revalidatePath('/knowledge');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[detachTag] Error:', error);
    return { success: false, error: 'Failed to detach tag' };
  }
}
