# PHASE 3 MASTER PLAN: DESIGN SYSTEM & IMPLEMENTATION
# Methodology: Design-First (Spec -> Verify -> Code)

This document outlines the strict execution order for Phase 3. **NO CODE** is written until the corresponding **DESIGN SPEC** (ASCII + Tokens) is approved.

---

## 📦 GROUP A: FOUNDATIONS (Global Theme)
**Goal**: Establish the "Functional Neo-Brutalism" physical laws (Colors, Fonts, Shapes).
- [ ] **SPEC-00**: Global Theme (Colors, Typography, Reset)
    - *Artifact*: `docs/phase-3-design/specs/00-global-theme.md`
    - *Scope*: `globals.css`, `layout.tsx`, Font Imports.
- [ ] **IMPL-00**: Implement Global Theme

## 🧩 GROUP B: ATOMS (Primitive Components)
**Goal**: Build the raw materials. High interactivity, tactile feel.
- [ ] **SPEC-01**: Core Atoms (Buttons, Inputs, Badges, Avatars)
    - *Artifact*: `docs/phase-3-design/specs/01-atoms.md`
    - *ASCII*: Button states (Default, Active, Hover), Input fields with focus rings.
- [ ] **IMPL-01**: Implement Atoms (Shadcn/UI overrides or Custom)

## 🛡️ GROUP B.2: SECURITY & STATES
**Goal**: Visual states for security features defined in Phase 2.
- [ ] **SPEC-01b**: Security UI (Lock Screen, Masked Data, Audit Log Row)
    - *Artifact*: `docs/phase-3-design/specs/01b-security-ui.md`
    - *Scope*: Auth Error pages, Session Timeout, Encrypted Field masking.
- [ ] **IMPL-01b**: Implement Security UI Components

## 🏗️ GROUP C: MOLECULES & LAYOUT (Structure)
**Goal**: Define how space is organized. "The Sketchbook" layout.
- [ ] **SPEC-02**: Structural Components (Sidebar, Topbar, Page Shell, Cards)
    - *Artifact*: `docs/phase-3-design/specs/02-structure.md`
    - *ASCII*: Sidebar states (Collapsed/Expanded), Header layout, Card variants.
- [ ] **IMPL-02**: Implement Modules (Layout.tsx, Sidebar.tsx)

## 📊 GROUP C.2: COMPLEX VIEWS
**Goal**: Brutalist interpretations of complex data visualizations.
- [ ] **SPEC-02b**: Data Views (Kanban Board, Gantt Chart, Data Grid)
    - *Artifact*: `docs/phase-3-design/specs/02b-complex-views.md`
    - *Scope*: Drag & Drop states, Timeline bars, Calendar grid.
- [ ] **IMPL-02b**: Implement View Components

## 🖥️ GROUP D: PAGE DESIGNS (Views)
**Goal**: Assemble components into usable interfaces.
- [ ] **SPEC-03**: Dashboard (Command Center)
    - *Artifact*: `docs/phase-3-design/specs/03-dashboard.md`
    - *ASCII*: Widget Grid, Welcome Banner, Activity Stream.
- [ ] **IMPL-03**: Implement Dashboard Page

- [ ] **SPEC-04**: Project Management (Kanban/List)
    - *Artifact*: `docs/phase-3-design/specs/04-projects.md`
    - *ASCII*: Kanban Board layout, Task Card detail.
- [ ] **IMPL-04**: Implement Projects Module

- [ ] **SPEC-05**: Finance Tracker
    - *Artifact*: `docs/phase-3-design/specs/05-finance.md`
    - *ASCII*: Budget Cards, Transaction Table.
- [ ] **IMPL-05**: Implement Finance Module

- [ ] **SPEC-06**: Knowledge Base (Wikis)
    - *Artifact*: `docs/phase-3-design/specs/06-knowledge.md`
    - *ASCII*: Document Reader, Sidebar TOC.
- [ ] **IMPL-06**: Implement Knowledge Module

---

## 📜 WORKFLOW FOR EACH SPEC:
1.  **Draft Spec**: Create `.md` with ASCII Mockup & visual tokens.
2.  **Review**: User compares spec against Neo-Brutalism guide.
3.  **Approval**: User signals "EXECUTE".
4.  **Codegen**: Implement into `@/components` or `app/`.
5.  **Verify**: Check visually in browser.
