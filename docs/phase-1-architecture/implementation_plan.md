# PHASE 1: REQUIREMENT ANALYSIS & SYSTEM ARCHITECTURE
# Status: LOCKED ✅ (Completed: 2026-01-26)

> **OBJECTIVE**: To establish a rock-solid foundation for "mrraihan Personal OS" by defining the architectural blueprint, security protocols, and tech stack before any code is written.

---

## 1. SYSTEM BLUEPRINT

### 1.1 High-Level Architecture
The system follows a **Modern Monolithic Architecture** optimized for a single-user power app but structured like a scalable enterprise system.

```mermaid
graph TD
    User[End User (Mr. Raihan)] -->|HTTPS / Secure| CF[Cloudflare CDN & WAF]
    CF -->|Reverse Proxy| VPS[VPS Hostinger (Coolify Manager)]
    
    subgraph "Application Container (Docker)"
        Next[Next.js App Router]
        Next -->|Server Actions| Logic[Business Logic Layer]
        Logic -->|ORM| Drizzle[Drizzle ORM]
    end
    
    subgraph "Data Persistence"
        Drizzle -->|TCP/IP| PG[(PostgreSQL Database)]
        Logic -->|S3 Protocol| R2[Cloudflare R2 Storage]
    end
    
    subgraph "External Services"
        Logic -->|Calendar API| GCal[Google Calendar]
        Logic -->|Rate Data| FX[OpenExchangeRates]
    end
```

### 1.2 Module Breakdown (Modular Monolith)
Although it's one Next.js app, code will be separated strictly by domain:
1.  **`@/modules/auth`**: Authentication, Session Management, Security Gates (Middleware).
2.  **`@/modules/core`**: Shared UI (Design System), Utilities, Hooks.
3.  **`@/modules/dashboard`**: Widget Grid System, Layout Orchestrator.
4.  **`@/modules/projects`**: Scrum/Kanban logic, Task operations.
5.  **`@/modules/knowledge`**: Block Editor, Page linking, Search engine.
6.  **`@/modules/finance`**: Transaction ledgers, Budgeting engine, Multi-currency logic.

---

## 2. TECH STACK SPECIFICATION (LOCKED)

| Category | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15 (App Router)** | industry standard, React Server Components for performance. |
| **Language** | **TypeScript 5.x** | Strict type safety is non-negotiable for stability. |
| **Styling** | **Tailwind CSS v4** | Rapid UI development with custom artistic config. |
| **UI Primitive** | **Radix UI / shadcn** | A11y foundation, fully customizable. |
| **Animation** | **Framer Motion** | Complex, fluid interruptions (The "Wow" factor). |
| **Database** | **PostgreSQL 16** | Robust relational integrity. |
| **ORM** | **Drizzle ORM** | Type-safe, lightweight, SQL-like performance (faster than Prisma). |
| **Validation** | **Zod** | Runtime schema validation (Backend & Frontend). |
| **Editor** | **Novel** | Headless block editor foundation (AI-powered). |
| **State Mgmt** | **Zustand** | Client-side state (minimalist & fast). |
| **Server State** | **TanStack Query** | Caching, optimistic updates, background refetch. |

---

## 3. SECURITY PROTOCOLS (LEVEL 2+)

To meet the "Anti-Hack" requirement:

### 3.1 Network & Access Control
*   **Strict CSP**: Content Security Policy enabling only trusted domains.
*   **Rate Limiting**: implemented via `upstash/ratelimit` or internal Redis (Docker) to block brute force on Login/API routes.
*   **Secure Headers**: HSTS, X-Frame-Options, X-Content-Type-Options.

### 3.2 Data Protection
*   **Argon2 Hashing**: For passwords (standard).
*   **Column-Level Encryption**: Sensitive fields (e.g., `finance_transactions.amount`, `diaries.content`) will be encrypted typically using AES-256-GCM before saving to DB.
    *   *Key Management*: Encryption key stored in ENV (Server-side ONLY).

### 3.3 Audit Logging
*   Middleware will intercept critical mutations (POST/PUT/DELETE) and log metadata (Time, IP, Action, ResourceID) to an immutable `audit_logs` table.

---

## 4. PROJECT STRUCTURE (STANDARD)

```
/
├── app/                  # Next.js App Router (Routes only)
├── modules/              # FEATURE LOGIC (The Core)
│   ├── auth/
│   ├── projects/
│   └── finance/
├── components/           # REUSABLE UI
│   ├── ui/               # Usage: "Atomic" components (Button, Input)
│   └── shared/           # Usage: "Molecules" (NavBar, Footer)
├── lib/                  # UTILITIES
│   ├── db/               # Drizzle Setup
│   ├── email/            # Email templates
│   └── security/         # Encryption/Hashing utils
├── public/               # Static assets
└── types/                # Global TS types
```

---

## 5. ACTION PLAN (EXECUTION STEPS)

1.  **Initialize Git**: Setup repo and branch `develop`.
2.  **Scaffold Project**: `create-next-app` with strict TS config.
3.  **Install Core Deps**: Install Tailwind, Lucide, Framer Motion.
4.  **Configure Linter**: Setup ESLint + Prettier with strict rules (e.g., no unused vars, explicit return types).
5.  **Setup Directory**: Create the folder structure defined above.
6.  **Commit**: Initial "Skeleton" Commit.
