# DESIGN SPEC 02: STRUCTURAL COMPONENTS
> "The Frame. Holds the chaos together."

This spec defines the persistent layout elements: Sidebar and Header.
Derived directly from **SRS Section 3 (Functional Requirements)**.

## 1. SIDEBAR (Navigation)
**Philosophy**: The "OS" Dock. Always visible on desktop.
**Width**: 280px (Fixed)
**Border**: Right, 3px solid black (`border-thick`)

### Menu Structure
The navigation is strictly divided into the 4 Core Modules + System.

```
+--------------------------+
|  PERSONAL OS         [<] | <--- Toggle
+--------------------------+
|  [ SEARCH...           ] | <--- Quick Jump (Cmd+K)
+--------------------------+
|                          |
|  MAIN                    |
|  [::] DASHBOARD          | <--- (FR-DASH) Overview
|                          |
|  WORK                    |
|  [##] PROJECTS           | <--- (FR-PROJ) Kanban, Gantt, Tasks
|       L Active Board     |
|       L Timeline         |
|                          |
|  LIFE                    |
|  [$$] FINANCE            | <--- (FR-FIN) Transactions, Budget
|  [@@] KNOWLEDGE          | <--- (FR-KB) Notes, Wiki, Docs
|                          |
|  SYSTEM                  |
|  [**] SETTINGS           | <--- Profile, Security (Spec-01b)
|  [->] LOGOUT             |
|                          |
| +----------------------+ |
| | [User] mrraihan      | |
| +----------------------+ |
+--------------------------+
```

### Style Rules
- **Active State**:
  - `bg-primary` (#38DBFF)
  - `border-3 border-black`
  - `shadow-[4px_4px_0px_0px_#000]` (Hard Shadow)
  - `translate-x-[-2px] translate-y-[-2px]` (Lifted)
- **Inactive State**:
  - `hover:bg-muted`
  - `font-bold`
- **Section Headers**: `text-xs font-mono text-muted-foreground uppercase tracking-widest pl-4 mb-2 mt-6`.

---

## 2. HEADER (Topbar)
**Philosophy**: Context Awareness.

### ASCII Concept
```
+---------------------------------------------------------------+
| [ BREADCRUMB / PATH ]                    [ STATUS ] [ NOTIF ] |
+---------------------------------------------------------------+
```

### Components
1.  **Breadcrumb**: `Home > Projects > Website Redesign` (Font: JetBrains Mono)
2.  **Status Indicator**:
    - `● ONLINE` (Green)
    - `○ SYNCING` (Yellow) - Important for reliable data save.
3.  **Notifications**: Alert bell for Due Dates (FR-PROJ-010).

---

## 3. APP SHELL
**Layout Strategy**:
- **Sidebar**: Fixed Left (`h-screen`).
- **Header**: Fixed Top (`h-16`, `top-0`, `left-280px`).
- **Main**: Scrollable (`pt-16`, `pl-[280px]`).
- **Bg Color**: `bg-background` (#FFFFFF).
