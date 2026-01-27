/**
 * Knowledge Base Validation Schemas
 * 
 * Zod schemas for validating knowledge base inputs.
 * Per Phase 4 Implementation Plan - Section 7.2
 */

import { z } from 'zod';

// ============================================
// PAGE SCHEMAS
// ============================================

export const createPageSchema = z.object({
  title: z.string()
    .min(1, 'Page title is required')
    .max(255, 'Page title must be at most 255 characters'),
  parentId: z.string().uuid('Invalid parent ID').optional().nullable(),
  icon: z.string().max(50).optional(),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;

export const updatePageSchema = z.object({
  title: z.string()
    .min(1, 'Page title is required')
    .max(255, 'Page title must be at most 255 characters')
    .optional(),
  icon: z.string().max(50).nullable().optional(),
  is_favorite: z.boolean().optional(),
  is_archived: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export type UpdatePageInput = z.infer<typeof updatePageSchema>;

export const movePageSchema = z.object({
  pageId: z.string().uuid('Invalid page ID'),
  parentId: z.string().uuid('Invalid parent ID').nullable(),
  sortOrder: z.number().int().min(0),
});

export type MovePageInput = z.infer<typeof movePageSchema>;

// ============================================
// BLOCK SCHEMAS
// ============================================

export const blockTypeEnum = z.enum([
  'paragraph',
  'heading1',
  'heading2',
  'heading3',
  'bulletList',
  'numberedList',
  'todo',
  'quote',
  'code',
  'divider',
  'image',
  'callout',
]);

export type BlockType = z.infer<typeof blockTypeEnum>;

export const blockSchema = z.object({
  id: z.string().uuid('Invalid block ID'),
  type: blockTypeEnum,
  content: z.record(z.string(), z.any()), // Flexible content structure (text, checked, language, etc.)
  sortOrder: z.number().int(),
});

export type BlockInput = z.infer<typeof blockSchema>;

export const saveBlocksSchema = z.object({
  pageId: z.string().uuid('Invalid page ID'),
  blocks: z.array(blockSchema),
});

export type SaveBlocksInput = z.infer<typeof saveBlocksSchema>;

// ============================================
// TAG SCHEMAS
// ============================================

export const createTagSchema = z.object({
  name: z.string()
    .min(1, 'Tag name is required')
    .max(50, 'Tag name must be at most 50 characters'),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional()
    .default('#F3F4F6'),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;

// ============================================
// SEARCH SCHEMA
// ============================================

export const searchPagesSchema = z.object({
  query: z.string()
    .min(1, 'Search query is required')
    .max(200, 'Search query must be at most 200 characters'),
});

export type SearchPagesInput = z.infer<typeof searchPagesSchema>;
