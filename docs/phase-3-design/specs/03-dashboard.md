# DESIGN SPEC 03: DASHBOARD (COMMAND CENTER)
> "The Cockpit. All systems go."

This spec defines the landing page of the Personal OS. It is a high-density, widget-based grid.
Derived from **SRS Section 3.2 (FR-DASH)**.

## 1. LAYOUT STRATEGY (The Grid)
**Philosophy**: Bento Box / Modular Grid.
**Grid**: CSS Grid with `grid-cols-4` (Desktop) and `grid-cols-1` (Mobile).
**Gap**: `gap-6` (24px).

### ASCII Concept
```
+------------------+ +------------------+ +------------------+ +------------------+
| WELCOME BANNER   | | CLOCK / DATE     | | QUICK ACTIONS    | | STATUS         |
| "Good Morning"   | | 10:42 AM         | | [New Task]       | | ● Online       |
| [Weather Icon]   | | Mon, 27 Jan      | | [Add Expense]    | | Sync: 100%     |
| (Span 2)         | | (Span 1)         | | [Note] (Span 1)  | | (Span 1)       |
+------------------+ +------------------+ +------------------+ +------------------+

+-------------------------------------+ +-----------------------------------------+
| WIDGET: TODAY'S FOCUS (Tasks)       | | WIDGET: FINANCIAL SNAPSHOT            |
|                                     | |                                       |
| [ ] Fix Login Bug            [High] | | THIS MONTH                            |
| [ ] Draft Phase 3 Spec       [Med]  | | Income:  Rp 25.000.000                |
| [ ] Review PR #42            [Low]  | | Expense: Rp 12.500.000                |
|                                     | | Balance: Rp 12.500.000                |
| (Span 2, Row Span 2)                | | (Span 2)                              |
+-------------------------------------+ +-----------------------------------------+

+-------------------------------------+ +-----------------------------------------+
| WIDGET: RECENT NOTES                | | WIDGET: CALENDAR PREVIEW              |
|                                     | |                                       |
| > Project Alpha Ideas               | | [ 10:00 ] Daily Standup               |
| > Grocery List                      | | [ 14:00 ] Deep Work                   |
| > Meeting Notes: Client X           | |                                       |
|                                     | | (Span 2)                              |
| (Span 2)                            | +-----------------------------------------+
+-------------------------------------+
```

## 2. WIDGET DEFINITIONS
All widgets follow the **Card** atom style (`border-thick`, `shadow-hard`).

### A. Welcome Banner (Header)
- **Content**: Greeting based on time, Current Weather (Icon), Date.
- **Style**: `bg-white`, `p-6`.

### B. Quick Actions
- **Buttons**: Icon-only or Icon+Text buttons that trigger Modals.
- **Style**: `grid grid-cols-2 gap-2`.

### C. Task Widget (FR-DASH-002)
- **Filter**: Tasks where `status != Done` AND `due_date <= Today`.
- **View**: Compact List.
- **Action**: Checkbox to complete directly.

### D. Finance Widget (FR-DASH-003)
- **Data**: Total Income/Expense for current month.
- **Visual**: Simple text or mini bar chart.
- **Privacy**: Respects `MaskedValue` component (Spec-01b).

## 3. IMPLEMENTATION PLAN
- **Page**: `src/app/dashboard/page.tsx`
- **Component**: `src/components/dashboard/dashboard-grid.tsx`
- **Widgets**: `src/components/dashboard/widgets/*`
