# DESIGN SPEC 02b: COMPLEX DATA VIEWS
> "Raw Data. No Fluff."

This spec defines the high-density components required for Project Management and Finance modules.

## 1. KANBAN BOARD
**Philosophy**: Physical index cards on a wall. Very distinct columns.

### ASCII Concept
```
[ COLUMN: TODO (3) ]          [ COLUMN: IN PROGRESS (1) ]
+--------------------+        +--------------------+
|                    |        |                    |
| +----------------+ |        | +----------------+ |
| | TASK-101       | |        | | TASK-102       | |
| | Fix Login Bug  | |        | | API Dev        | |
| | [High] [Def]   | |        | | [Med] [Feat]   | |
| +----------------+ |        | +----------------+ |
| ^ Border: 3px      |        | ^ Border: 3px      |
|   Shadow: 4px      |        |   Shadow: 4px      |
|                    |        |                    |
+--------------------+        +--------------------+
^ Border-left: 1px dashed black
```

### Style Rules
- **Columns**: `bg-muted/30`, `border-r-2 border-black` (Vertical dividers).
- **Cards**: `bg-white`, `border-thick`, `shadow-hard`.
- **Drag State**: Card rotates slightly (2deg), shadow increases to `8px`.
- **Drop Zone**: `bg-accent` pattern (striped).

---

## 2. GANTT CHART (Timeline)
**Philosophy**: Tape on a whiteboard. Continuous, solid blocks.

### ASCII Concept
```
| OCT 01 | OCT 02 | OCT 03 | OCT 04 | OCT 05 |
+--------+--------+--------+--------+--------+
| [ TASK A: PLANNING ------------------]     | <--- Block: Primary
|        [ TASK B: DESIGN -----------]       | <--- Block: Secondary
|                 [ TASK C: DEV -----]       | <--- Block: Black
```

### Style Rules
- **Timeline Grid**: `border-1` solid black lines. No soft gray lines.
- **Task Bars**: 
  - `rounded-none` (Rectangle).
  - `border-2 border-black`.
  - Colors: Primary (Active), Secondary (Review), Black (Done).
- **Connectors**: 90-degree elbow lines (no curves).

---

## 3. DATA GRID (Finance/Audit)
**Philosophy**: The Spreadsheet. Maximum density, monospace precision.

### ASCII Concept
```
+-------------+-------------+------------------+
| DATE        | TRANSACTION | AMOUNT           | <--- Header: Black, White Text
+-------------+-------------+------------------+
| 2024-01-20  | AWS Bill    | - Rp 1.500.000   |
+-------------+-------------+------------------+
| 2024-01-21  | Salary      | + Rp 25.000.000  | <--- Row: White
+-------------+-------------+------------------+
| 2024-01-22  | Coffee      | - Rp 50.000      | <--- Row: Muted (Zebra)
+-------------+-------------+------------------+
```

### Style Rules
- **Header**: `bg-black text-white font-bold uppercase`.
- **Cells**: `border-b-2 border-black`, `font-mono`.
- **Zebra Striping**: `even:bg-muted`.
- **Hover**: Row highlights `bg-accent` (Yellow).

---

## IMPLEMENTATION PLAN
1. **Libraries**:
   - Kanban: `@dnd-kit/core` (Robust accessibility).
   - Grid: TanStack Table (`@tanstack/react-table`).
   - Gantt: Custom SVG or HTML implementation (Brutalist style is simple).
2. **Components**:
   - `src/components/views/kanban-board.tsx`
   - `src/components/views/data-grid.tsx`
