# PHASE 2: REQUIREMENTS & DATA MODELING
# Status: IN_PROGRESS

> **OBJECTIVE**: Mendefinisikan kebutuhan sistem secara lengkap melalui dokumentasi formal dan diagram visual sebelum implementasi database dan fitur.

---

## 1. DELIVERABLES OVERVIEW

### 📄 Dokumen (5 Total)

| No | Dokumen | Deskripsi | Prioritas |
|----|---------|-----------|-----------|
| 1 | **System Requirements Specification (SRS)** | Dokumen master: kebutuhan fungsional, non-fungsional, constraints | P0 |
| 2 | **Business Requirements Document (BRD)** | Kebutuhan bisnis high-level (1 halaman) | P1 |
| 3 | **Use Case Document** | Skenario interaksi user dengan sistem | P0 |
| 4 | **Data Requirements Document** | Kebutuhan data, format, sumber, relasi | P0 |
| 5 | **Requirements Traceability Matrix (RTM)** | Mapping requirements → implementation | P1 |

### 📊 Diagram (6 Total)

| No | Diagram | Deskripsi | Format |
|----|---------|-----------|--------|
| 1 | **Context Diagram** | Big picture: sistem & entitas eksternal | Mermaid |
| 2 | **Data Flow Diagram (DFD)** | Level 0: aliran data high-level | Mermaid |
| 3 | **Entity Relationship Diagram (ERD)** | Struktur database lengkap | Mermaid + Drizzle Schema |
| 4 | **Use Case Diagram** | Aktor & interaksi dengan fitur | Mermaid |
| 5 | **Activity Diagram** | Alur proses bisnis kompleks | Mermaid |
| 6 | **State Transition Diagram** | Status lifecycle (Task, Transaction) | Mermaid |

---

## 2. DOCUMENT SPECIFICATIONS

### 2.1 System Requirements Specification (SRS)

**Struktur:**
1. **Introduction** - Tujuan, scope, definisi
2. **Overall Description** - Perspektif produk, fungsi utama, user characteristics
3. **Functional Requirements** - FR-001 s/d FR-XXX (per module)
   - Authentication Module
   - Dashboard Module
   - Project Management Module
   - Knowledge Base Module
   - Finance Module
4. **Non-Functional Requirements**
   - Performance (response time, load capacity)
   - Security (encryption, auth, audit)
   - Usability (accessibility, responsiveness)
   - Reliability (uptime, backup, recovery)
5. **External Interface Requirements**
   - User Interface
   - API Interface
   - Hardware Interface (if any)
6. **Constraints & Assumptions**

### 2.2 Business Requirements Document (BRD)

**Struktur (1 halaman):**
1. Business Objectives
2. Success Criteria
3. Scope (In/Out)
4. Key Features Summary
5. Timeline Overview

### 2.3 Use Case Document

**Per Use Case:**
- UC-ID, Name, Actor(s)
- Preconditions, Postconditions
- Main Flow (happy path)
- Alternative Flows
- Exception Flows

**Modules to Cover:**
- Auth: Login, Logout, Register (future)
- Dashboard: View widgets, Customize layout
- Projects: CRUD Task, Kanban operations, Gantt view
- Knowledge: CRUD Page, Block editing, Search
- Finance: CRUD Transaction, Budgeting, Reports

### 2.4 Data Requirements Document

**Per Entity:**
- Entity name, description
- Attributes (name, type, constraints)
- Relationships (1:1, 1:N, M:N)
- Data source (user input, system generated, external API)
- Validation rules

### 2.5 Requirements Traceability Matrix (RTM)

| Req ID | Description | Use Case | Design | Code Module | Test Case | Status |
|--------|-------------|----------|--------|-------------|-----------|--------|
| FR-001 | User login | UC-001 | - | auth | TC-001 | - |

---

## 3. DIAGRAM SPECIFICATIONS

### 3.1 Context Diagram
```
[User] ←→ [mrraihan Personal OS] ←→ [Google Calendar API]
                                 ←→ [Cloudflare R2]
                                 ←→ [PostgreSQL]
```

### 3.2 Data Flow Diagram (Level 0)
- External Entities: User, Google Calendar, R2 Storage
- Processes: Auth, Project Mgmt, Knowledge Base, Finance
- Data Stores: PostgreSQL tables

### 3.3 ERD - Entities Preview

**Core Entities:**
| Entity | Description |
|--------|-------------|
| `users` | User account |
| `sessions` | Auth sessions |
| `audit_logs` | Security audit trail |

**Project Management:**
| Entity | Description |
|--------|-------------|
| `projects` | Project container |
| `tasks` | Individual tasks |
| `task_statuses` | Status definitions |
| `task_labels` | Label/tag definitions |

**Knowledge Base:**
| Entity | Description |
|--------|-------------|
| `pages` | Knowledge pages |
| `blocks` | Content blocks (Notion-style) |

**Finance:**
| Entity | Description |
|--------|-------------|
| `accounts` | Financial accounts (wallet, bank) |
| `categories` | Transaction categories |
| `transactions` | Income/expense records |
| `budgets` | Budget definitions |
| `recurring_transactions` | Subscription/recurring payments |

### 3.4 Use Case Diagram
- Actors: User (primary), System (automated jobs)
- Use Cases grouped by module

### 3.5 Activity Diagram
- Task lifecycle (Create → In Progress → Review → Done)
- Transaction workflow (Input → Validate → Save → Categorize)

### 3.6 State Transition Diagram
- Task States: `backlog` → `todo` → `in_progress` → `review` → `done` / `archived`
- Transaction States: `pending` → `completed` / `cancelled`

---

## 4. DATABASE SCHEMA IMPLEMENTATION

Setelah ERD disetujui, akan diimplementasikan menggunakan:
- **Drizzle ORM** - Schema definition
- **PostgreSQL** - Database engine
- **Zod** - Runtime validation schemas

---

## 5. ACTION PLAN (EXECUTION STEPS)

### Step 1: Document Creation
1. [x] Create BRD (business overview)
2. [x] Create SRS (functional + non-functional)
3. [x] Create Use Case Document
4. [x] Create Data Requirements Document
5. [x] Create Data Dictionary
6. [x] Create Risk Register
7. [x] Create Security Architecture

### Step 2: Diagram Creation
1. [x] Context Diagram (Mermaid)
2. [x] DFD Level 0 (Mermaid)
3. [x] Use Case Diagram (Mermaid)
4. [x] ERD (Mermaid + detailed)
5. [x] Activity Diagrams (key flows)
6. [x] State Diagrams (Task, Transaction)
7. [x] Sequence Diagrams (interaction flows)
8. [x] Component Diagram (architecture)

### Step 3: Schema Implementation
1. [x] Drizzle schema files
2. [x] Zod validation schemas
3. [x] TypeScript interfaces

### Step 4: Traceability
1. [x] Create RTM linking all requirements

### Step 5: Review & Lock
1. Review all documents
2. Get approval
3. Lock Phase 2

---

## 6. FILE STRUCTURE

```
docs/phase-2-requirements/
├── 01-brd.md                    # Business Requirements
├── 02-srs.md                    # System Requirements Specification
├── 03-use-cases.md              # Use Case Document
├── 04-data-requirements.md      # Data Requirements
├── 05-rtm.md                    # Traceability Matrix
├── diagrams/
│   ├── context-diagram.md
│   ├── dfd-level0.md
│   ├── erd.md
│   ├── use-case-diagram.md
│   ├── activity-diagrams.md
│   └── state-diagrams.md
└── checklist.md
```
