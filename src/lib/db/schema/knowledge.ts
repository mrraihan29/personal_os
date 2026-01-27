/**
 * Knowledge Base Schema
 * 
 * Database tables for Notion-like knowledge base with nested pages,
 * block-based content, and tagging system.
 * 
 * Per Phase 4 Implementation Plan - Section 3.2.3
 */

import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  primaryKey,
  index,
  uniqueIndex,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ============================================
// KB_PAGES TABLE (Nested Pages)
// ============================================
export const kbPages = pgTable('kb_pages', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  parent_id: uuid('parent_id').references((): AnyPgColumn => kbPages.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  icon: varchar('icon', { length: 50 }), // Emoji or icon name
  cover_image_url: text('cover_image_url'),
  is_favorite: boolean('is_favorite').default(false),
  is_archived: boolean('is_archived').default(false),
  sort_order: integer('sort_order').default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('kb_pages_user_id_idx').on(table.user_id),
  parentIdx: index('kb_pages_parent_id_idx').on(table.parent_id),
  slugUserIdx: uniqueIndex('kb_pages_slug_user_idx').on(table.slug, table.user_id),
}));

// ============================================
// KB_BLOCKS TABLE (Block-based Content)
// ============================================
export const kbBlocks = pgTable('kb_blocks', {
  id: uuid('id').defaultRandom().primaryKey(),
  page_id: uuid('page_id').references(() => kbPages.id, { onDelete: 'cascade' }).notNull(),
  parent_block_id: uuid('parent_block_id').references((): AnyPgColumn => kbBlocks.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 30 }).notNull(), // paragraph, heading1, heading2, heading3, bulletList, etc.
  content: jsonb('content').notNull(), // Flexible content structure
  sort_order: integer('sort_order').notNull(),
}, (table) => ({
  pageIdx: index('kb_blocks_page_id_idx').on(table.page_id),
}));

// ============================================
// KB_TAGS TABLE
// ============================================
export const kbTags = pgTable('kb_tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).default('#F3F4F6'),
}, (table) => ({
  userIdx: index('kb_tags_user_id_idx').on(table.user_id),
}));

// ============================================
// KB_PAGE_TAGS JUNCTION TABLE
// ============================================
export const kbPageTags = pgTable('kb_page_tags', {
  page_id: uuid('page_id').references(() => kbPages.id, { onDelete: 'cascade' }).notNull(),
  tag_id: uuid('tag_id').references(() => kbTags.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.page_id, table.tag_id] }),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type KBPage = typeof kbPages.$inferSelect;
export type NewKBPage = typeof kbPages.$inferInsert;

export type KBBlock = typeof kbBlocks.$inferSelect;
export type NewKBBlock = typeof kbBlocks.$inferInsert;

export type KBTag = typeof kbTags.$inferSelect;
export type NewKBTag = typeof kbTags.$inferInsert;
