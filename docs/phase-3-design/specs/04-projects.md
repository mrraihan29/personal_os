# DESIGN SPEC 04: PROJECT MANAGEMENT MODULE
> "Your Work. Visualized."

This spec defines the core PM views: Kanban, List, and Gantt.
Derived from **SRS Section 3.3 (FR-PROJ)**.

## 1. DATA MODEL RECAP (From Phase 2)
- **Project**: Container for tasks. Has `name`, `status`, `color`.
- **Task**: Work item. Has `title`, `status`, `priority`, `due_date`, `labels[]`.
- **Subtask**: Child of Task. Simpler, checkbox-style completion.

## 2. KANBAN VIEW (FR-PROJ-004, 013)

### ASCII Concept
```
+---------------------------------------------------------------------------------------+
| [< Back to Projects]  PROJECT: WEBSITE REDESIGN  [View: KANBAN v] [+ Add Task] [...]  |
+---------------------------------------------------------------------------------------+
|                                                                                       |
| +-----------------+ +-----------------+ +-----------------+ +-----------------+       |
| | TODO (3)        | | IN PROGRESS (1) | | REVIEW (0)      | | DONE (5)        |       |
| +-----------------+ +-----------------+ +-----------------+ +-----------------+       |
| | +-------------+ | | +-------------+ |                   | | +-------------+ |       |
| | | TASK-001    | | | | TASK-002    | |                   | | | TASK-004    | |       |
| | | Fix Bug     | | | | Design Spec | |                   | | | Deploy v1   | |       |
| | | [High][Bug] | | | | [Med][Doc]  | |                   | | | [Low][Done] | |       |
| | +-------------+ | | +-------------+ |                   | | +-------------+ |       |
| | +-------------+ |                   |                   |                   |       |
| | | TASK-003    | |                   |                   |                   |       |
| | | Write Tests | |                   |                   |                   |       |
| | +-------------+ |                   |                   |                   |       |
| +-----------------+ +-----------------+ +-----------------+ +-----------------+       |
+---------------------------------------------------------------------------------------+
```

### Style Rules
- **Column**: `bg-muted/30`, `border-r-2 border-dashed border-black`.
- **Card**: `bg-white`, `border-thick`, `shadow-hard`. Hover: `rotate-1`, `shadow-lg`.
- **Drag Active**: `rotate-3`, `shadow-[8px_8px_0_#000]`, `ring-2 ring-accent`.

## 3. LIST VIEW (FR-PROJ-005)

### ASCII Concept
```
+-------------+------------------------------------------+----------+-----------+--------+
| STATUS      | TASK                                     | PRIORITY | DUE DATE  | LABELS |
+-------------+------------------------------------------+----------+-----------+--------+
| [ ] TODO    | Fix Login Bug on Auth Module             | HIGH     | 27 Jan    | [Bug]  |
+-------------+------------------------------------------+----------+-----------+--------+
| [/] WIP     | Draft Phase 3 Design Specs               | MED      | 28 Jan    | [Doc]  |
+-------------+------------------------------------------+----------+-----------+--------+
```

### Style Rules
- Uses `<DataGrid>` component (Spec-02b).
- **Header**: `bg-black text-white`.
- **Row Hover**: `bg-accent`.

## 4. GANTT VIEW (FR-PROJ-006)

### ASCII Concept
```
| TASK NAME     | JAN 20 | JAN 21 | JAN 22 | JAN 23 | JAN 24 | JAN 25 |
+---------------+--------+--------+--------+--------+--------+--------+
| Design Spec   | [==============================]                     |
| Implement     |        |        | [======================]          |
| Testing       |        |        |        |        | [======]        |
```

### Style Rules
- **Bars**: `bg-primary`, `border-2 border-black`, `rounded-none`.
- **Today Line**: `border-l-2 border-danger` (Red vertical line).

## 5. IMPLEMENTATION PLAN
- **Page**: `src/app/projects/page.tsx` (List of all projects)
- **Page**: `src/app/projects/[id]/page.tsx` (Single project view with tabs)
- **Components**:
  - `src/components/projects/kanban-view.tsx`
  - `src/components/projects/list-view.tsx`
  - `src/components/projects/task-card.tsx`
