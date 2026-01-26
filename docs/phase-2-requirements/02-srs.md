# SYSTEM REQUIREMENTS SPECIFICATION (SRS)
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

---

## 1. INTRODUCTION

### 1.1 Purpose
Dokumen ini mendefinisikan kebutuhan fungsional dan non-fungsional lengkap untuk sistem "mrraihan Personal OS", sebuah aplikasi web all-in-one untuk manajemen proyek, knowledge base, dan keuangan pribadi.

### 1.2 Scope
Sistem ini mencakup 5 modul utama: Authentication, Dashboard, Project Management, Knowledge Base, dan Finance. Sistem dikembangkan sebagai aplikasi web menggunakan Next.js dengan PostgreSQL sebagai database.

### 1.3 Definitions & Acronyms

| Term | Definition |
|------|------------|
| **FR** | Functional Requirement |
| **NFR** | Non-Functional Requirement |
| **UC** | Use Case |
| **Block** | Unit konten dalam Knowledge Base (paragraph, heading, list, dll) |
| **Widget** | Komponen modular di Dashboard |

### 1.4 References
- BRD (01-brd.md)
- Phase 1 Architecture (docs/phase-1-architecture/implementation_plan.md)

---

## 2. OVERALL DESCRIPTION

### 2.1 Product Perspective
mrraihan Personal OS adalah sistem standalone yang berjalan di VPS pribadi. Sistem berinteraksi dengan:
- **Google Calendar API** - Sinkronisasi event
- **Cloudflare R2** - Asset storage
- **PostgreSQL** - Data persistence

### 2.2 User Characteristics
- **Primary User**: Solo power user (mrraihan)
- **Technical Level**: High (developer)
- **Usage Pattern**: Daily, multi-device (desktop & mobile)

### 2.3 Operating Environment
- **Server**: VPS Hostinger dengan Coolify (Docker)
- **Client**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Mobile**: Responsive web (no native app)

---

## 3. FUNCTIONAL REQUIREMENTS

### 3.1 Authentication Module (AUTH)

| ID | Requirement | Priority | UC Ref |
|----|-------------|----------|--------|
| FR-AUTH-001 | Sistem HARUS menyediakan login dengan email/password | P0 | UC-001 |
| FR-AUTH-002 | Sistem HARUS membuat session terenkripsi setelah login berhasil | P0 | UC-001 |
| FR-AUTH-003 | Sistem HARUS menyediakan fungsi logout | P0 | UC-002 |
| FR-AUTH-004 | Sistem HARUS memvalidasi session pada setiap request protected | P0 | - |
| FR-AUTH-005 | Sistem HARUS mencatat audit log untuk login/logout | P1 | - |
| FR-AUTH-006 | Sistem HARUS mengunci akun setelah 5 failed attempts (15 menit) | P1 | - |
| FR-AUTH-007 | Sistem HARUS meng-hash password dengan Argon2 | P0 | - |

### 3.2 Dashboard Module (DASH)

| ID | Requirement | Priority | UC Ref |
|----|-------------|----------|--------|
| FR-DASH-001 | Sistem HARUS menampilkan dashboard dengan layout grid widget | P0 | UC-010 |
| FR-DASH-002 | Sistem HARUS menyediakan widget "Today's Tasks" | P0 | UC-011 |
| FR-DASH-003 | Sistem HARUS menyediakan widget "Financial Summary" | P0 | UC-012 |
| FR-DASH-004 | Sistem HARUS menyediakan widget "Recent Notes" | P1 | UC-013 |
| FR-DASH-005 | Sistem HARUS menyediakan widget "Calendar Preview" | P1 | UC-014 |
| FR-DASH-006 | User HARUS dapat menyesuaikan posisi widget | P2 | UC-015 |
| FR-DASH-007 | Sistem HARUS menyimpan preferensi layout user | P2 | - |

### 3.3 Project Management Module (PROJ)

| ID | Requirement | Priority | UC Ref |
|----|-------------|----------|--------|
| FR-PROJ-001 | Sistem HARUS mendukung CRUD Projects | P0 | UC-020 |
| FR-PROJ-002 | Sistem HARUS mendukung CRUD Tasks dalam Project | P0 | UC-021 |
| FR-PROJ-003 | Sistem HARUS mendukung Subtasks dalam Task | P1 | UC-022 |
| FR-PROJ-004 | Sistem HARUS menyediakan Kanban Board view | P0 | UC-023 |
| FR-PROJ-005 | Sistem HARUS menyediakan List view | P0 | UC-024 |
| FR-PROJ-006 | Sistem HARUS menyediakan Gantt Chart view | P1 | UC-025 |
| FR-PROJ-007 | Sistem HARUS menyediakan Calendar view | P1 | UC-026 |
| FR-PROJ-008 | Sistem HARUS mendukung Task Labels (color-coded) | P1 | UC-027 |
| FR-PROJ-009 | Sistem HARUS mendukung Task Priority levels | P1 | UC-028 |
| FR-PROJ-010 | Sistem HARUS mendukung Due Date pada Task | P0 | UC-029 |
| FR-PROJ-011 | Sistem HARUS mendukung Task Status workflow | P0 | UC-030 |
| FR-PROJ-012 | Sistem DAPAT sinkronisasi dengan Google Calendar | P2 | UC-031 |
| FR-PROJ-013 | Sistem HARUS mendukung drag-and-drop di Kanban | P0 | UC-023 |
| FR-PROJ-014 | Sistem HARUS mendukung time tracking per Task | P2 | UC-032 |
| FR-PROJ-015 | Sistem HARUS mendukung Task comments/notes | P2 | UC-033 |

### 3.4 Knowledge Base Module (KB)

| ID | Requirement | Priority | UC Ref |
|----|-------------|----------|--------|
| FR-KB-001 | Sistem HARUS mendukung CRUD Pages | P0 | UC-040 |
| FR-KB-002 | Sistem HARUS menyediakan Block-based Editor | P0 | UC-041 |
| FR-KB-003 | Editor HARUS mendukung block types: Paragraph, Heading (H1-H3), Bullet List, Numbered List, Todo, Quote, Code, Divider | P0 | UC-041 |
| FR-KB-004 | Sistem HARUS mendukung nested pages (child pages) | P1 | UC-042 |
| FR-KB-005 | Sistem HARUS mendukung page tags | P1 | UC-043 |
| FR-KB-006 | Sistem HARUS menyediakan full-text search | P0 | UC-044 |
| FR-KB-007 | Sistem HARUS mendukung drag-and-drop blocks | P1 | UC-041 |
| FR-KB-008 | Sistem HARUS menyimpan auto-save setiap perubahan | P0 | - |
| FR-KB-009 | Sistem HARUS mendukung keyboard shortcuts | P1 | UC-045 |
| FR-KB-010 | Sistem HARUS menampilkan breadcrumb navigation | P1 | - |
| FR-KB-011 | Editor HARUS mendukung inline formatting (bold, italic, strikethrough, code) | P0 | UC-041 |
| FR-KB-012 | Sistem DAPAT mendukung image upload dalam blocks | P2 | UC-046 |

### 3.5 Finance Module (FIN)

| ID | Requirement | Priority | UC Ref |
|----|-------------|----------|--------|
| FR-FIN-001 | Sistem HARUS mendukung CRUD Accounts (Wallet, Bank, E-wallet) | P0 | UC-050 |
| FR-FIN-002 | Sistem HARUS mendukung CRUD Categories (Income/Expense) | P0 | UC-051 |
| FR-FIN-003 | Sistem HARUS mendukung CRUD Transactions | P0 | UC-052 |
| FR-FIN-004 | Transaction HARUS memiliki: date, amount, category, account, description | P0 | UC-052 |
| FR-FIN-005 | Sistem HARUS menghitung balance per Account | P0 | - |
| FR-FIN-006 | Sistem HARUS menampilkan total income/expense per periode | P0 | UC-053 |
| FR-FIN-007 | Sistem HARUS mendukung Budget per Category | P1 | UC-054 |
| FR-FIN-008 | Sistem HARUS menghitung & menampilkan budget usage | P1 | UC-054 |
| FR-FIN-009 | Sistem HARUS mendukung Recurring Transactions (subscriptions) | P1 | UC-055 |
| FR-FIN-010 | Sistem HARUS menyediakan laporan bulanan | P1 | UC-056 |
| FR-FIN-011 | Sistem HARUS menyediakan grafik pengeluaran per kategori | P1 | UC-057 |
| FR-FIN-012 | Sistem HARUS mendukung transfer antar Account | P1 | UC-058 |
| FR-FIN-013 | Sistem HARUS menyimpan amount terenkripsi di database | P0 | - |
| FR-FIN-014 | Sistem HARUS mendukung filter transaksi by date, category, account | P0 | UC-059 |

---

## 4. NON-FUNCTIONAL REQUIREMENTS

### 4.1 Performance (PERF)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PERF-001 | Page load time (First Contentful Paint) | < 1.5 detik |
| NFR-PERF-002 | Time to Interactive | < 3 detik |
| NFR-PERF-003 | API response time (average) | < 200ms |
| NFR-PERF-004 | Database query time (p95) | < 100ms |
| NFR-PERF-005 | Lighthouse Performance Score | > 90 |
| NFR-PERF-006 | Bundle size (initial load) | < 200KB gzipped |

### 4.2 Security (SEC)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-SEC-001 | Password hashing | Argon2id |
| NFR-SEC-002 | Session management | Secure HTTP-only cookies |
| NFR-SEC-003 | HTTPS enforcement | HSTS header |
| NFR-SEC-004 | Rate limiting | 100 req/min per IP (API), 5 attempts for login |
| NFR-SEC-005 | Content Security Policy | Strict CSP headers |
| NFR-SEC-006 | SQL Injection protection | Parameterized queries (Drizzle ORM) |
| NFR-SEC-007 | XSS protection | React's default escaping + sanitization |
| NFR-SEC-008 | Sensitive data encryption | AES-256-GCM for financial amounts |
| NFR-SEC-009 | Audit logging | All auth & critical mutations logged |
| NFR-SEC-010 | Secure headers | X-Frame-Options, X-Content-Type-Options |

### 4.3 Usability (USE)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-USE-001 | Mobile responsive | 100% features accessible on mobile |
| NFR-USE-002 | Theme support | Dark mode & Light mode |
| NFR-USE-003 | Keyboard navigation | Full keyboard accessibility |
| NFR-USE-004 | Loading states | Skeleton loaders for all async content |
| NFR-USE-005 | Error messages | User-friendly, actionable error messages |
| NFR-USE-006 | Confirmation dialogs | For destructive actions |

### 4.4 Reliability (REL)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-REL-001 | System uptime | 99.5% |
| NFR-REL-002 | Data backup | Daily automated backups |
| NFR-REL-003 | Graceful degradation | App usable if external APIs fail |
| NFR-REL-004 | Error recovery | Auto-retry for failed operations |
| NFR-REL-005 | Data integrity | Foreign key constraints, transactions |

### 4.5 Maintainability (MAINT)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-MAINT-001 | Code coverage | > 70% for critical paths |
| NFR-MAINT-002 | Documentation | JSDoc for complex functions |
| NFR-MAINT-003 | Type safety | 100% TypeScript, no `any` |
| NFR-MAINT-004 | Modular architecture | Feature-based module separation |

---

## 5. EXTERNAL INTERFACE REQUIREMENTS

### 5.1 User Interface
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 + Custom Design System
- **Components**: shadcn/ui (customized) + Custom components
- **Animation**: Framer Motion
- **Icons**: Lucide React

### 5.2 API Interface
- **Type**: REST-like (Server Actions / API Routes)
- **Format**: JSON
- **Validation**: Zod schemas
- **Error Format**: `{ error: string, code: string, details?: object }`

### 5.3 Database Interface
- **Engine**: PostgreSQL 16
- **ORM**: Drizzle ORM
- **Connection**: Direct TCP (Docker network)

### 5.4 External APIs
| Service | Purpose | Authentication |
|---------|---------|----------------|
| Google Calendar | Event sync | OAuth 2.0 |
| Cloudflare R2 | File storage | API Key |

---

## 6. CONSTRAINTS

### 6.1 Technical Constraints
- TypeScript strict mode mandatory
- No server-side rendering for authenticated pages (security)
- PostgreSQL only (no multi-database support)

### 6.2 Business Constraints
- Single user only (no multi-tenancy in v1)
- IDR currency only
- Self-hosted infrastructure

---

## 7. ASSUMPTIONS & DEPENDENCIES

### 7.1 Assumptions
- VPS memiliki minimal 2GB RAM
- PostgreSQL tersedia dan dapat diakses
- User memiliki akses internet stabil

### 7.2 Dependencies
- Novel.js untuk block editor
- Auth.js untuk authentication
- Drizzle ORM untuk database operations
- Google Calendar API untuk sync

---

**Document Status**: APPROVED
**Total FR**: 55
**Total NFR**: 25
**Next Review**: After Use Case completion
**Approver**: mrraihan
