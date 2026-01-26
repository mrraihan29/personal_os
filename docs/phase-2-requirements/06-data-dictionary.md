# DATA DICTIONARY
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

> Glossary lengkap untuk semua istilah bisnis, teknis, dan domain-specific yang digunakan dalam sistem.

---

## 1. BUSINESS DOMAIN TERMS

### 1.1 General Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Personal OS** | Sistem operasi personal berbasis web yang menggabungkan fungsi manajemen proyek, knowledge base, dan keuangan | Nama produk | "mrraihan Personal OS" |
| **Module** | Unit fungsional besar dalam sistem yang menangani domain tertentu | Architecture | Authentication, Dashboard, Projects, Knowledge, Finance |
| **Widget** | Komponen UI modular yang menampilkan ringkasan data di Dashboard | Dashboard | Tasks Today Widget, Financial Summary Widget |
| **User** | Individu yang menggunakan sistem (single-user dalam v1) | Auth | mrraihan |

### 1.2 Project Management Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Project** | Container tingkat atas untuk mengelompokkan tasks terkait | Projects Module | "Personal OS Development", "Marketing Campaign" |
| **Task** | Unit kerja individual dengan status, prioritas, dan deadline | Projects Module | "Implement login page", "Fix navigation bug" |
| **Subtask** | Task yang merupakan bagian dari task parent (hierarki) | Projects Module | Parent: "Setup Auth" → Subtask: "Create login form" |
| **Status** | State workflow dari task | Kanban | Backlog, Todo, In Progress, Review, Done |
| **Priority** | Tingkat urgensi task | Task attribute | None (0), Low (1), Medium (2), High (3), Urgent (4) |
| **Label** | Tag visual untuk kategorisasi task | Task attribute | "Bug", "Feature", "Urgent", "Design" |
| **Kanban Board** | Visualisasi tasks dalam kolom berdasarkan status | View type | Board dengan kolom: Backlog → Todo → Done |
| **Gantt Chart** | Visualisasi timeline tasks dengan dependencies | View type | Timeline horizontal dengan bar per task |
| **Due Date** | Tanggal target penyelesaian task | Task attribute | 2026-01-30 |
| **Time Tracking** | Pencatatan waktu aktual yang dihabiskan untuk task | Feature | Estimated: 2h, Actual: 3h |

### 1.3 Knowledge Base Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Page** | Dokumen dalam knowledge base yang berisi blocks | KB Module | "Meeting Notes", "Project Ideas" |
| **Block** | Unit konten atomik dalam page | KB Module | Paragraph block, Heading block, List block |
| **Block Type** | Jenis konten yang dapat disimpan dalam block | Editor | paragraph, heading1, bulletList, codeBlock |
| **Nested Page** | Page yang merupakan child dari page lain (hierarki) | KB Structure | "Development" → "Frontend" → "CSS Tips" |
| **Tag** | Label untuk kategorisasi dan pencarian pages | KB attribute | #work, #personal, #ideas |
| **Inline Formatting** | Styling teks dalam block | Editor | Bold, Italic, Strikethrough, Code |
| **Command Menu** | Menu yang muncul saat mengetik "/" untuk memilih block type | Editor UX | "/" → Heading 1, Bullet List, Quote |
| **Auto-save** | Penyimpanan otomatis perubahan tanpa klik Save | Feature | Debounced 1 detik setelah perubahan |
| **Breadcrumb** | Navigasi hierarki yang menunjukkan path ke page saat ini | Navigation | Home > Work > Projects > Auth System |

### 1.4 Finance Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Account** | Tempat penyimpanan uang (dompet, bank, dll) | Finance Module | "Cash Wallet", "BCA", "GoPay" |
| **Account Type** | Kategori account | Account attribute | cash, bank, e-wallet, credit |
| **Category** | Klasifikasi transaksi berdasarkan tujuan | Finance Module | "Food & Beverage", "Transportation", "Salary" |
| **Category Type** | Jenis kategori (income atau expense) | Category attribute | income, expense |
| **Transaction** | Record perpindahan uang masuk atau keluar | Finance Module | "Lunch - Rp 50.000", "Salary - Rp 10.000.000" |
| **Transaction Type** | Jenis transaksi | Transaction attribute | income, expense, transfer |
| **Transfer** | Perpindahan uang antar account | Transaction type | Cash → BCA Rp 1.000.000 |
| **Balance** | Saldo current dari account | Calculated field | Initial + Income - Expense |
| **Budget** | Batas pengeluaran per kategori per periode | Feature | "Food: Max Rp 2.000.000/month" |
| **Budget Period** | Rentang waktu budget berlaku | Budget attribute | monthly, weekly, yearly |
| **Budget Usage** | Persentase budget yang sudah terpakai | Calculated field | 75% (Rp 1.500.000 / Rp 2.000.000) |
| **Recurring Transaction** | Transaksi yang berulang otomatis | Feature | "Netflix - Rp 150.000/month" |
| **Frequency** | Seberapa sering recurring terjadi | Recurring attribute | daily, weekly, monthly, yearly |
| **Next Due Date** | Tanggal recurring berikutnya akan diproses | Recurring attribute | 2026-02-01 |

---

## 2. TECHNICAL TERMS

### 2.1 Architecture Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Server Action** | Fungsi server-side yang dipanggil langsung dari client | Next.js | `createTask.ts` with "use server" |
| **Server Component** | React component yang dirender di server | Next.js RSC | Page components, Layout |
| **Client Component** | React component yang dirender di browser | React | Interactive forms, Kanban drag |
| **Middleware** | Kode yang berjalan sebelum request mencapai route | Next.js | Auth check, rate limiting |
| **App Router** | Sistem routing berbasis file di Next.js 13+ | Next.js | `app/dashboard/page.tsx` |
| **Route Handler** | API endpoint di App Router | Next.js | `app/api/auth/[...nextauth]/route.ts` |
| **Revalidation** | Proses refresh cache/data setelah mutation | Next.js | `revalidatePath('/projects')` |

### 2.2 Database Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Schema** | Definisi struktur tabel database | Drizzle | `schema/users.ts` |
| **Migration** | Script untuk mengubah struktur database | Drizzle | `0001_create_users.sql` |
| **Primary Key (PK)** | Identifier unik untuk record | Database | `id UUID` |
| **Foreign Key (FK)** | Referensi ke primary key tabel lain | Database | `user_id → users.id` |
| **Index** | Struktur data untuk mempercepat query | Database | `idx_tasks_project` |
| **Full-Text Search (FTS)** | Pencarian teks dengan ranking dan highlighting | PostgreSQL | `to_tsvector`, `ts_rank` |
| **JSONB** | Tipe data JSON binary di PostgreSQL | Database | `blocks.content` |
| **TIMESTAMPTZ** | Timestamp dengan timezone | Database | `created_at TIMESTAMPTZ` |
| **Soft Delete** | Penandaan record sebagai deleted tanpa hapus fisik | Pattern | `deleted_at IS NOT NULL` |
| **Transaction** | Sekelompok operasi database yang atomic | PostgreSQL | `BEGIN ... COMMIT` |

### 2.3 Security Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Argon2id** | Algoritma password hashing yang aman | Security | Password storage |
| **AES-256-GCM** | Algoritma enkripsi simetris | Security | Financial amount encryption |
| **IV (Initialization Vector)** | Random bytes untuk enkripsi | Cryptography | 16 bytes random |
| **Session Token** | String random untuk identifikasi session | Auth | 32 bytes hex |
| **HTTP-Only Cookie** | Cookie yang tidak bisa diakses JavaScript | Security | Session cookie |
| **CSRF** | Cross-Site Request Forgery attack | Security | Mitigated by SameSite cookie |
| **XSS** | Cross-Site Scripting attack | Security | Mitigated by React escaping |
| **SQL Injection** | Attack via malicious SQL input | Security | Mitigated by parameterized queries |
| **Rate Limiting** | Pembatasan jumlah request | Security | 100 req/min per IP |
| **HSTS** | HTTP Strict Transport Security | Security | Force HTTPS |
| **CSP** | Content Security Policy | Security | Restrict resource loading |
| **Audit Log** | Catatan aktivitas untuk keamanan | Security | Login, Logout, mutations |

### 2.4 UI/UX Terms

| Term | Definition | Context | Example |
|------|------------|---------|---------|
| **Optimistic Update** | Update UI sebelum server confirm | UX Pattern | Task muncul langsung sebelum save selesai |
| **Skeleton Loader** | Placeholder animasi saat loading | UX Pattern | Gray boxes pulsing |
| **Toast** | Notifikasi temporary | UX Component | "Task created successfully" |
| **Modal** | Dialog overlay | UX Component | Confirm delete, create form |
| **Debounce** | Delay eksekusi sampai user berhenti input | Performance | Search after 300ms, save after 1s |
| **Drag & Drop** | Interaksi memindahkan elemen dengan mouse | UX | Kanban card drag |
| **Responsive** | Layout yang menyesuaikan ukuran layar | Design | Mobile, tablet, desktop views |
| **Dark Mode** | Tema dengan warna gelap | Design | Background dark, text light |

---

## 3. ABBREVIATIONS & ACRONYMS

| Acronym | Full Form | Meaning |
|---------|-----------|---------|
| **FR** | Functional Requirement | Kebutuhan fungsional sistem |
| **NFR** | Non-Functional Requirement | Kebutuhan non-fungsional (performance, security, dll) |
| **UC** | Use Case | Skenario interaksi user dengan sistem |
| **TC** | Test Case | Skenario pengujian |
| **ERD** | Entity Relationship Diagram | Diagram relasi antar entitas |
| **DFD** | Data Flow Diagram | Diagram aliran data |
| **RTM** | Requirements Traceability Matrix | Matrix pelacakan requirements |
| **CRUD** | Create, Read, Update, Delete | Operasi dasar data |
| **API** | Application Programming Interface | Interface untuk komunikasi antar sistem |
| **REST** | Representational State Transfer | Arsitektur API |
| **JWT** | JSON Web Token | Format token untuk auth (tidak digunakan, pakai session) |
| **ORM** | Object-Relational Mapping | Layer abstraksi database |
| **SSR** | Server-Side Rendering | Rendering di server |
| **RSC** | React Server Components | React komponen untuk server |
| **CSR** | Client-Side Rendering | Rendering di browser |
| **FTS** | Full-Text Search | Pencarian teks lengkap |
| **TTI** | Time to Interactive | Waktu sampai halaman interaktif |
| **FCP** | First Contentful Paint | Waktu konten pertama muncul |
| **LCP** | Largest Contentful Paint | Waktu konten terbesar muncul |
| **CLS** | Cumulative Layout Shift | Pergeseran layout kumulatif |
| **ACID** | Atomicity, Consistency, Isolation, Durability | Properti transaksi database |
| **UUID** | Universally Unique Identifier | Format ID unik |
| **ULID** | Universally Unique Lexicographically Sortable Identifier | UUID yang sortable |

---

## 4. STATUS & STATE VALUES

### 4.1 Task Status Values

| Value | Display Name | Description | Kanban Column |
|-------|--------------|-------------|---------------|
| `backlog` | Backlog | Ide, belum direncanakan | Column 1 |
| `todo` | To Do | Direncanakan, siap dikerjakan | Column 2 |
| `in_progress` | In Progress | Sedang dikerjakan | Column 3 |
| `review` | Review | Menunggu review | Column 4 |
| `done` | Done | Selesai | Column 5 |
| `archived` | Archived | Dihapus (soft delete) | Hidden |

### 4.2 Task Priority Values

| Value | Display Name | Color | Icon |
|-------|--------------|-------|------|
| `0` | None | Gray | - |
| `1` | Low | Blue | ↓ |
| `2` | Medium | Yellow | → |
| `3` | High | Orange | ↑ |
| `4` | Urgent | Red | ⚡ |

### 4.3 Transaction Type Values

| Value | Display Name | Effect on Balance |
|-------|--------------|-------------------|
| `income` | Income | + (Add) |
| `expense` | Expense | - (Subtract) |
| `transfer` | Transfer | - from source, + to target |

### 4.4 Account Type Values

| Value | Display Name | Icon |
|-------|--------------|------|
| `cash` | Cash | 💵 |
| `bank` | Bank | 🏦 |
| `e-wallet` | E-Wallet | 📱 |
| `credit` | Credit Card | 💳 |

### 4.5 Recurring Frequency Values

| Value | Display Name | Next Date Calculation |
|-------|--------------|----------------------|
| `daily` | Daily | + 1 day |
| `weekly` | Weekly | + 7 days |
| `monthly` | Monthly | + 1 month (same day) |
| `yearly` | Yearly | + 1 year |

---

## 5. VALIDATION RULES

### 5.1 User Input Validation

| Field | Type | Rules | Error Message |
|-------|------|-------|---------------|
| `email` | string | Required, valid email format, max 255 | "Invalid email format" |
| `password` | string | Required, min 8 chars | "Password must be at least 8 characters" |
| `name` | string | Required, 1-100 chars | "Name is required" |
| `task.title` | string | Required, 1-200 chars | "Title is required" |
| `transaction.amount` | number | Required, > 0 | "Amount must be positive" |
| `transaction.date` | date | Required, valid date | "Invalid date" |

### 5.2 Business Rules

| Rule | Description | Enforcement |
|------|-------------|-------------|
| **Single User** | Hanya 1 user yang dapat mengakses sistem | Auth middleware |
| **IDR Only** | Semua amount dalam Rupiah | Frontend + Backend |
| **Positive Amount** | Transaction amount harus > 0 | Zod validation |
| **Future Date Warning** | Tanggal transaksi di masa depan menampilkan warning | Frontend only |
| **Budget Cascade** | Hapus kategori → hapus budget terkait | ON DELETE CASCADE |
| **Task Hierarchy** | Subtask max 1 level (no nested subtasks) | Backend validation |

---

**Document Status**: COMPLETE
**Total Terms**: 100+
**Categories**: Business (4), Technical (4), Abbreviations, Status Values, Validation Rules
