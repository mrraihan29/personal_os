# REQUIREMENTS TRACEABILITY MATRIX (RTM)
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

---

## Purpose
Dokumen ini melacak setiap requirement dari Business Requirements hingga implementasi, memastikan tidak ada gap dalam development.

---

## 1. AUTHENTICATION MODULE

| Req ID | Requirement | Use Case | Entity | Code Module | Test Case |
|--------|-------------|----------|--------|-------------|-----------|
| FR-AUTH-001 | Login dengan email/password | UC-001 | users, sessions | `modules/auth` | TC-AUTH-001 |
| FR-AUTH-002 | Session terenkripsi | UC-001 | sessions | `modules/auth` | TC-AUTH-002 |
| FR-AUTH-003 | Logout | UC-002 | sessions | `modules/auth` | TC-AUTH-003 |
| FR-AUTH-004 | Validasi session | - | sessions | `modules/auth` | TC-AUTH-004 |
| FR-AUTH-005 | Audit log login/logout | UC-003 | audit_logs | `lib/security` | TC-AUTH-005 |
| FR-AUTH-006 | Lock setelah 5 failed | UC-001 | users | `modules/auth` | TC-AUTH-006 |
| FR-AUTH-007 | Argon2 password hashing | UC-001 | users | `lib/security` | TC-AUTH-007 |

---

## 2. DASHBOARD MODULE

| Req ID | Requirement | Use Case | Entity | Code Module | Test Case |
|--------|-------------|----------|--------|-------------|-----------|
| FR-DASH-001 | Grid widget layout | UC-010 | dashboard_widgets | `modules/dashboard` | TC-DASH-001 |
| FR-DASH-002 | Today's Tasks widget | UC-011 | tasks | `modules/dashboard` | TC-DASH-002 |
| FR-DASH-003 | Financial Summary widget | UC-012 | fin_transactions | `modules/dashboard` | TC-DASH-003 |
| FR-DASH-004 | Recent Notes widget | UC-013 | kb_pages | `modules/dashboard` | TC-DASH-004 |
| FR-DASH-005 | Calendar Preview widget | UC-014 | tasks | `modules/dashboard` | TC-DASH-005 |
| FR-DASH-006 | Customize widget position | UC-015 | dashboard_widgets | `modules/dashboard` | TC-DASH-006 |
| FR-DASH-007 | Simpan preferensi layout | UC-015 | dashboard_widgets | `modules/dashboard` | TC-DASH-007 |

---

## 3. PROJECT MANAGEMENT MODULE

| Req ID | Requirement | Use Case | Entity | Code Module | Test Case |
|--------|-------------|----------|--------|-------------|-----------|
| FR-PROJ-001 | CRUD Projects | UC-020 | projects | `modules/projects` | TC-PROJ-001 |
| FR-PROJ-002 | CRUD Tasks | UC-021 | tasks | `modules/projects` | TC-PROJ-002 |
| FR-PROJ-003 | Subtasks | UC-022 | tasks (self-ref) | `modules/projects` | TC-PROJ-003 |
| FR-PROJ-004 | Kanban Board view | UC-023 | tasks, task_statuses | `modules/projects` | TC-PROJ-004 |
| FR-PROJ-005 | List view | UC-024 | tasks | `modules/projects` | TC-PROJ-005 |
| FR-PROJ-006 | Gantt Chart view | UC-025 | tasks | `modules/projects` | TC-PROJ-006 |
| FR-PROJ-007 | Calendar view | UC-026 | tasks | `modules/projects` | TC-PROJ-007 |
| FR-PROJ-008 | Task Labels | UC-027 | task_labels, task_label_assignments | `modules/projects` | TC-PROJ-008 |
| FR-PROJ-009 | Task Priority | UC-028 | tasks.priority | `modules/projects` | TC-PROJ-009 |
| FR-PROJ-010 | Due Date | UC-029 | tasks.due_date | `modules/projects` | TC-PROJ-010 |
| FR-PROJ-011 | Status workflow | UC-030 | task_statuses | `modules/projects` | TC-PROJ-011 |
| FR-PROJ-012 | Google Calendar sync | UC-031 | - (external) | `modules/projects` | TC-PROJ-012 |
| FR-PROJ-013 | Drag-and-drop Kanban | UC-023 | tasks.sort_order | `modules/projects` | TC-PROJ-013 |
| FR-PROJ-014 | Time tracking | UC-032 | tasks.actual_minutes | `modules/projects` | TC-PROJ-014 |
| FR-PROJ-015 | Task comments | UC-033 | task_comments | `modules/projects` | TC-PROJ-015 |

---

## 4. KNOWLEDGE BASE MODULE

| Req ID | Requirement | Use Case | Entity | Code Module | Test Case |
|--------|-------------|----------|--------|-------------|-----------|
| FR-KB-001 | CRUD Pages | UC-040 | kb_pages | `modules/knowledge` | TC-KB-001 |
| FR-KB-002 | Block-based Editor | UC-041 | kb_blocks | `modules/knowledge` | TC-KB-002 |
| FR-KB-003 | Block types support | UC-041 | kb_blocks.type | `modules/knowledge` | TC-KB-003 |
| FR-KB-004 | Nested pages | UC-042 | kb_pages (self-ref) | `modules/knowledge` | TC-KB-004 |
| FR-KB-005 | Page tags | UC-043 | kb_page_tags, assignments | `modules/knowledge` | TC-KB-005 |
| FR-KB-006 | Full-text search | UC-044 | kb_pages (FTS index) | `modules/knowledge` | TC-KB-006 |
| FR-KB-007 | Drag-and-drop blocks | UC-041 | kb_blocks.sort_order | `modules/knowledge` | TC-KB-007 |
| FR-KB-008 | Auto-save | UC-041 | kb_blocks | `modules/knowledge` | TC-KB-008 |
| FR-KB-009 | Keyboard shortcuts | UC-045 | - | `modules/knowledge` | TC-KB-009 |
| FR-KB-010 | Breadcrumb navigation | UC-040 | kb_pages | `modules/knowledge` | TC-KB-010 |
| FR-KB-011 | Inline formatting | UC-041 | kb_blocks.content | `modules/knowledge` | TC-KB-011 |
| FR-KB-012 | Image upload | UC-046 | kb_blocks (R2) | `modules/knowledge` | TC-KB-012 |

---

## 5. FINANCE MODULE

| Req ID | Requirement | Use Case | Entity | Code Module | Test Case |
|--------|-------------|----------|--------|-------------|-----------|
| FR-FIN-001 | CRUD Accounts | UC-050 | fin_accounts | `modules/finance` | TC-FIN-001 |
| FR-FIN-002 | CRUD Categories | UC-051 | fin_categories | `modules/finance` | TC-FIN-002 |
| FR-FIN-003 | CRUD Transactions | UC-052 | fin_transactions | `modules/finance` | TC-FIN-003 |
| FR-FIN-004 | Transaction fields | UC-052 | fin_transactions | `modules/finance` | TC-FIN-004 |
| FR-FIN-005 | Balance per Account | - | fin_accounts.current_balance | `modules/finance` | TC-FIN-005 |
| FR-FIN-006 | Period summary | UC-053 | fin_transactions | `modules/finance` | TC-FIN-006 |
| FR-FIN-007 | Budget per Category | UC-054 | fin_budgets | `modules/finance` | TC-FIN-007 |
| FR-FIN-008 | Budget usage display | UC-054 | fin_transactions | `modules/finance` | TC-FIN-008 |
| FR-FIN-009 | Recurring Transactions | UC-055 | fin_recurring | `modules/finance` | TC-FIN-009 |
| FR-FIN-010 | Monthly report | UC-056 | fin_transactions | `modules/finance` | TC-FIN-010 |
| FR-FIN-011 | Expense chart | UC-057 | fin_transactions | `modules/finance` | TC-FIN-011 |
| FR-FIN-012 | Transfer antar Account | UC-058 | fin_transactions | `modules/finance` | TC-FIN-012 |
| FR-FIN-013 | Amount encryption | - | fin_transactions.amount | `lib/security` | TC-FIN-013 |
| FR-FIN-014 | Filter transactions | UC-059 | fin_transactions | `modules/finance` | TC-FIN-014 |

---

## 6. NON-FUNCTIONAL REQUIREMENTS MAPPING

| NFR ID | Category | Requirement | Implementation |
|--------|----------|-------------|----------------|
| NFR-PERF-001 | Performance | FCP < 1.5s | Next.js SSR + optimization |
| NFR-PERF-002 | Performance | TTI < 3s | Code splitting, lazy loading |
| NFR-PERF-003 | Performance | API < 200ms | Drizzle ORM, indexing |
| NFR-SEC-001 | Security | Argon2 hashing | `lib/security` |
| NFR-SEC-002 | Security | HTTP-only cookies | Auth.js config |
| NFR-SEC-003 | Security | HSTS | Middleware headers |
| NFR-SEC-004 | Security | Rate limiting | `upstash/ratelimit` |
| NFR-SEC-005 | Security | CSP headers | `next.config.ts` |
| NFR-SEC-008 | Security | AES-256-GCM | `lib/security` |
| NFR-USE-001 | Usability | Mobile responsive | Tailwind CSS responsive |
| NFR-USE-002 | Usability | Dark/Light mode | CSS variables + Zustand |
| NFR-REL-001 | Reliability | 99.5% uptime | VPS monitoring |
| NFR-MAINT-003 | Maintainability | 100% TypeScript | tsconfig strict |

---

## 7. COVERAGE SUMMARY

| Module | Total FR | Mapped to UC | Mapped to Entity | Code Module |
|--------|----------|--------------|------------------|-------------|
| Authentication | 7 | 7 | 3 | ✅ |
| Dashboard | 7 | 7 | 4 | ✅ |
| Project Management | 15 | 15 | 6 | ✅ |
| Knowledge Base | 12 | 12 | 4 | ✅ |
| Finance | 14 | 14 | 4 | ✅ |
| **TOTAL** | **55** | **55** | **21** | **✅** |

---

**Document Status**: COMPLETE
**Coverage**: 100% requirements traced
**Next Step**: Database schema implementation
**Approver**: mrraihan
