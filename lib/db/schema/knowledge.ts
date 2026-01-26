import { pgTable, uuid, varchar, text, integer, boolean, jsonb, timestamp, primaryKey, foreignKey } from "drizzle-orm/pg-core";
import { users } from "./auth";

// -----------------------------------------------------------------------------
// KB PAGES
// -----------------------------------------------------------------------------
export const kbPages = pgTable("kb_pages", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentPageId: uuid("parent_page_id"), // Self-reference
  title: varchar("title", { length: 200 }).notNull(),
  icon: varchar("icon", { length: 50 }),
  coverImageUrl: text("cover_image_url"),
  sortOrder: integer("sort_order").default(0),
  isFavorite: boolean("is_favorite").default(false),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
  deletedAt: timestamp("deleted_at", { mode: "date", withTimezone: true }),
}, (table) => {
  return {
    parentReference: foreignKey({
      columns: [table.parentPageId],
      foreignColumns: [table.id],
      name: "kb_pages_parent_page_id_fkey",
    }),
  };
});

// -----------------------------------------------------------------------------
// KB BLOCKS
// -----------------------------------------------------------------------------
export const kbBlocks = pgTable("kb_blocks", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  pageId: uuid("page_id").notNull().references(() => kbPages.id, { onDelete: "cascade" }),
  parentBlockId: uuid("parent_block_id"), // Self-reference for nested blocks
  type: varchar("type", { length: 30 }).notNull(), // paragraph, heading1, etc
  content: jsonb("content").notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).defaultNow(),
}, (table) => {
  return {
    parentReference: foreignKey({
      columns: [table.parentBlockId],
      foreignColumns: [table.id],
      name: "kb_blocks_parent_block_id_fkey",
    }),
  };
});

// -----------------------------------------------------------------------------
// KB PAGE TAGS
// -----------------------------------------------------------------------------
export const kbPageTags = pgTable("kb_page_tags", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(),
  color: varchar("color", { length: 7 }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).defaultNow(),
});

// -----------------------------------------------------------------------------
// KB PAGE TAG ASSIGNMENTS
// -----------------------------------------------------------------------------
export const kbPageTagAssignments = pgTable("kb_page_tag_assignments", {
  pageId: uuid("page_id").notNull().references(() => kbPages.id, { onDelete: "cascade" }),
  tagId: uuid("tag_id").notNull().references(() => kbPageTags.id, { onDelete: "cascade" }),
}, (t) => ({
  pk: primaryKey({ columns: [t.pageId, t.tagId] }),
}));
