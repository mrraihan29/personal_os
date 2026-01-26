# BUSINESS REQUIREMENTS DOCUMENT (BRD)
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

---

## 1. BUSINESS OBJECTIVES

### 1.1 Vision Statement
Membangun **All-in-One Personal & Project Management System** yang menggantikan dan mengintegrasikan fungsi dari berbagai SaaS (Trello, ClickUp, Notion, Evernote, Money Expense Tracker) menjadi satu sistem terpadu yang sepenuhnya dikontrol oleh pengguna.

### 1.2 Business Goals

| ID | Goal | Success Metric |
|----|------|----------------|
| BG-01 | Konsolidasi tools | Menggantikan 5+ aplikasi eksternal |
| BG-02 | Data ownership | 100% data tersimpan di infrastruktur sendiri |
| BG-03 | Productivity boost | Pengurangan context switching antar aplikasi |
| BG-04 | Financial clarity | Tracking keuangan real-time dengan akurasi tinggi |
| BG-05 | Knowledge retention | Semua catatan dan pengetahuan tersentralisasi |

---

## 2. SUCCESS CRITERIA

| Criteria | Target | Measurement |
|----------|--------|-------------|
| System Uptime | 99.5% | VPS monitoring |
| Page Load Time | < 2 detik | Lighthouse Performance |
| Data Entry Speed | < 30 detik per transaksi | User testing |
| Search Accuracy | 95%+ relevant results | Quality testing |
| Mobile Usability | Fully responsive | Real device testing |
| Security | Zero breaches | Security audit |

---

## 3. SCOPE

### 3.1 In Scope ✅

| Module | Description |
|--------|-------------|
| **Authentication** | Login, session management, security gates |
| **Dashboard** | Widget-based command center, customizable layout |
| **Project Management** | Tasks, Kanban, List view, Gantt chart, Calendar integration |
| **Knowledge Base** | Block-based editor (Notion-style), pages, tagging, search |
| **Finance** | Income/expense tracking, budgeting, recurring transactions, reports |

### 3.2 Out of Scope ❌ (Future Phases)

| Feature | Reason |
|---------|--------|
| Multi-user / Team collaboration | Solo use only in v1 |
| AI Integration | Post-MVP enhancement |
| Mobile native app | Web-first, responsive design |
| Third-party integrations (selain Google Calendar) | Complexity reduction |
| Multi-currency | IDR only in v1 |

---

## 4. KEY FEATURES SUMMARY

### 4.1 Authentication Module
- Email/password login
- Secure session management
- Audit logging

### 4.2 Dashboard Module
- Modular widget system
- Today's tasks overview
- Financial snapshot
- Recent notes
- Calendar preview

### 4.3 Project Management Module
- **Views**: Kanban Board, List View, Gantt Chart, Calendar View
- **Hierarchy**: Projects → Tasks → Subtasks
- **Features**: Labels, priorities, due dates, time tracking
- **Integration**: Google Calendar sync

### 4.4 Knowledge Base Module
- Block-based editor (Novel.js)
- Nested pages
- Tags and categories
- Full-text search
- Quick capture

### 4.5 Finance Module
- Accounts (Wallet, Bank, E-wallet)
- Categories (Income/Expense)
- Transaction logging
- Budget definitions
- Recurring transactions (subscriptions)
- Reports & analytics

---

## 5. STAKEHOLDERS

| Role | Name | Responsibility |
|------|------|----------------|
| Product Owner | mrraihan | Final approval, requirements |
| Developer | mrraihan | Implementation |
| End User | mrraihan | Daily usage, feedback |

---

## 6. TIMELINE OVERVIEW

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 | Architecture Setup | ✅ COMPLETE |
| Phase 2 | Requirements & Data Modeling | 🟢 CURRENT |
| Phase 3 | UI/UX Design System | 🔴 PENDING |
| Phase 4 | Core Module Implementation | 🔴 PENDING |
| Phase 5 | Testing & Optimization | 🔴 PENDING |
| Phase 6 | Deployment | 🔴 PENDING |

---

## 7. CONSTRAINTS & ASSUMPTIONS

### 7.1 Constraints
- Single developer resource
- Self-hosted VPS (Hostinger + Coolify)
- Budget: Time only, no paid external services except hosting

### 7.2 Assumptions
- Stable internet connection for online access
- Modern browser support only (Chrome, Firefox, Safari, Edge)
- PostgreSQL database available on VPS

---

## 8. RISKS

| Risk | Impact | Mitigation |
|------|--------|------------|
| Scope creep | High | Strict Waterfall methodology |
| Technical complexity (Block Editor) | Medium | Use existing library (Novel.js) |
| Data loss | High | Regular backups, audit logging |
| Security breach | Critical | Level 2+ security implementation |

---

**Document Status**: DRAFT
**Next Review**: After SRS completion
**Approver**: mrraihan
