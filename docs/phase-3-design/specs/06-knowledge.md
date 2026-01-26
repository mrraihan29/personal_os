# DESIGN SPEC 06: KNOWLEDGE BASE MODULE
> "Your Second Brain."

This spec defines the Note-Taking / Wiki system using a block-based editor.
Derived from **SRS Section 3.4 (FR-KB)**.

## 1. DATA MODEL RECAP (From Phase 2)
- **Page**: A document. Has `title`, `slug`, `parent_id` (for nesting), `content` (JSON blocks).
- **Block**: A content unit. Types: Paragraph, Heading, List, Todo, Quote, Code, Divider.
- **Tag**: For categorization. Has `name`, `color`.

## 2. PAGE LIST / SIDEBAR (FR-KB-004)

### ASCII Concept
```
+---------------------------+
| KNOWLEDGE BASE       [+]  |
+---------------------------+
| 🔍 Search...              |
+---------------------------+
|                           |
| 📄 Project Alpha Ideas    |
|    └─ 📄 Brainstorm Notes |
|    └─ 📄 Meeting 2026-01  |
| 📄 Grocery List           |
| 📄 Travel Plans           |
|                           |
+---------------------------+
| [📁 All Pages]            |
| [🏷️ Tags]                 |
+---------------------------+
```

### Style Rules
- **Tree Structure**: Indented children with `pl-4` per level.
- **Active Page**: `bg-primary`, `border-thick`, `shadow-sm`.
- **Hover**: `bg-muted`.

## 3. PAGE EDITOR (FR-KB-002, 003, 007)

### ASCII Concept
```
+-----------------------------------------------------------------------+
| [< Back]  📄 PROJECT ALPHA IDEAS                    [Tags] [•••]      |
+-----------------------------------------------------------------------+
| # Heading 1 (Sora, Bold)                                              |
|                                                                       |
| Body text paragraph using IBM Plex Sans. This is the main content.    |
|                                                                       |
| - Bullet point one                                                    |
| - Bullet point two                                                    |
|                                                                       |
| > This is a blockquote with thick left border (black 3px).            |
|                                                                       |
| ```code block with JetBrains Mono```                                  |
|                                                                       |
| [ ] Todo item unchecked                                               |
| [x] Todo item completed                                               |
+-----------------------------------------------------------------------+
```

### Block Types (FR-KB-003)
| Block | Style |
|-------|-------|
| **Heading (H1-H3)** | `font-heading`, `font-bold`, Sizes: 3xl/2xl/xl |
| **Paragraph** | `font-body`, `text-base`, `leading-relaxed` |
| **Bullet List** | `list-disc`, `ml-6` |
| **Numbered List** | `list-decimal`, `ml-6` |
| **Todo** | Checkbox with label, `line-through` when done |
| **Quote** | `border-l-4 border-black`, `pl-4`, `italic` |
| **Code** | `font-mono`, `bg-black text-white`, `p-4` |
| **Divider** | `border-t-2 border-black`, `my-6` |

### Editor Features
- **Slash Menu**: Type `/` to insert blocks.
- **Drag Handle**: Visible on block hover, drag to reorder.
- **Auto-Save**: Debounced save after typing stops (FR-KB-008).

## 4. BREADCRUMB NAVIGATION (FR-KB-010)

### ASCII Concept
```
HOME > KNOWLEDGE > PROJECT ALPHA > BRAINSTORM NOTES
```

### Style Rules
- `font-mono`, `text-sm`, `text-muted-foreground`.
- Separator: `>` with `mx-2`.

## 5. FULL-TEXT SEARCH (FR-KB-006)

### ASCII Concept
```
+-----------------------------------------------------------------------+
| 🔍 Search: "project alpha"                                            |
+-----------------------------------------------------------------------+
| RESULTS (3)                                                           |
+-----------------------------------------------------------------------+
| 📄 Project Alpha Ideas                                                |
|    ...the **project alpha** initiative aims to...                     | <- Highlight match
+-----------------------------------------------------------------------+
| 📄 Meeting Notes                                                      |
|    ...discussed **project alpha** timeline...                         |
+-----------------------------------------------------------------------+
```

## 6. IMPLEMENTATION PLAN
- **Tech**: Novel.js (Headless block editor based on Tiptap/ProseMirror).
- **Page**: `src/app/knowledge/page.tsx` (List View)
- **Page**: `src/app/knowledge/[slug]/page.tsx` (Editor View)
- **Components**:
  - `src/components/knowledge/page-tree.tsx`
  - `src/components/knowledge/editor.tsx`
