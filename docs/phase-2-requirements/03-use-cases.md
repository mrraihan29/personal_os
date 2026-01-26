# USE CASE DOCUMENT
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

---

## 1. ACTORS

| Actor | Type | Description |
|-------|------|-------------|
| **User** | Primary | Pengguna utama sistem (mrraihan) |
| **System** | Secondary | Sistem untuk automated jobs (recurring transactions, reminders) |
| **Google Calendar** | External | Sinkronisasi event |

---

## 2. USE CASE LIST

### 2.1 Authentication Module

| UC ID | Name | Actor | Priority |
|-------|------|-------|----------|
| UC-001 | Login | User | P0 |
| UC-002 | Logout | User | P0 |
| UC-003 | View Audit Log | User | P2 |

### 2.2 Dashboard Module

| UC ID | Name | Actor | Priority |
|-------|------|-------|----------|
| UC-010 | View Dashboard | User | P0 |
| UC-011 | View Today's Tasks Widget | User | P0 |
| UC-012 | View Financial Summary Widget | User | P0 |
| UC-013 | View Recent Notes Widget | User | P1 |
| UC-014 | View Calendar Preview Widget | User | P1 |
| UC-015 | Customize Widget Layout | User | P2 |

### 2.3 Project Management Module

| UC ID | Name | Actor | Priority |
|-------|------|-------|----------|
| UC-020 | Manage Projects (CRUD) | User | P0 |
| UC-021 | Manage Tasks (CRUD) | User | P0 |
| UC-022 | Manage Subtasks | User | P1 |
| UC-023 | View Kanban Board | User | P0 |
| UC-024 | View Task List | User | P0 |
| UC-025 | View Gantt Chart | User | P1 |
| UC-026 | View Calendar | User | P1 |
| UC-027 | Manage Task Labels | User | P1 |
| UC-028 | Set Task Priority | User | P1 |
| UC-029 | Set Due Date | User | P0 |
| UC-030 | Change Task Status | User | P0 |
| UC-031 | Sync with Google Calendar | User, Google Calendar | P2 |
| UC-032 | Track Task Time | User | P2 |
| UC-033 | Add Task Comment | User | P2 |

### 2.4 Knowledge Base Module

| UC ID | Name | Actor | Priority |
|-------|------|-------|----------|
| UC-040 | Manage Pages (CRUD) | User | P0 |
| UC-041 | Edit Page Content (Block Editor) | User | P0 |
| UC-042 | Create Nested Page | User | P1 |
| UC-043 | Manage Page Tags | User | P1 |
| UC-044 | Search Pages | User | P0 |
| UC-045 | Use Keyboard Shortcuts | User | P1 |
| UC-046 | Upload Image | User | P2 |

### 2.5 Finance Module

| UC ID | Name | Actor | Priority |
|-------|------|-------|----------|
| UC-050 | Manage Accounts (CRUD) | User | P0 |
| UC-051 | Manage Categories (CRUD) | User | P0 |
| UC-052 | Manage Transactions (CRUD) | User | P0 |
| UC-053 | View Period Summary | User | P0 |
| UC-054 | Manage Budgets | User | P1 |
| UC-055 | Manage Recurring Transactions | User | P1 |
| UC-056 | View Monthly Report | User | P1 |
| UC-057 | View Expense Chart | User | P1 |
| UC-058 | Transfer Between Accounts | User | P1 |
| UC-059 | Filter Transactions | User | P0 |
| UC-060 | Process Recurring Transaction | System | P1 |

---

## 3. USE CASE DETAILS

### UC-001: Login

| Field | Value |
|-------|-------|
| **ID** | UC-001 |
| **Name** | Login |
| **Actor** | User |
| **Preconditions** | User memiliki akun terdaftar, User belum login |
| **Postconditions** | User terautentikasi, Session aktif, Audit log tercatat |

**Main Flow:**
1. User membuka halaman login
2. User memasukkan email dan password
3. Sistem memvalidasi kredensial
4. Sistem membuat session terenkripsi
5. Sistem mencatat audit log
6. Sistem redirect ke Dashboard

**Alternative Flows:**
- **3a. Kredensial salah**: Sistem menampilkan error, increment failed attempts
- **3b. Akun terkunci**: Sistem menampilkan pesan locked dengan countdown

**Exception Flows:**
- **E1. Server error**: Sistem menampilkan error message, log error

---

### UC-002: Logout

| Field | Value |
|-------|-------|
| **ID** | UC-002 |
| **Name** | Logout |
| **Actor** | User |
| **Preconditions** | User sudah login |
| **Postconditions** | Session terminated, Redirect ke login |

**Main Flow:**
1. User klik tombol logout
2. Sistem menghapus session
3. Sistem mencatat audit log
4. Sistem redirect ke halaman login

---

### UC-020: Manage Projects (CRUD)

| Field | Value |
|-------|-------|
| **ID** | UC-020 |
| **Name** | Manage Projects |
| **Actor** | User |
| **Preconditions** | User sudah login |
| **Postconditions** | Project created/updated/deleted |

**Main Flow (Create):**
1. User membuka halaman Projects
2. User klik "New Project"
3. User mengisi form (name, description, color)
4. User klik Save
5. Sistem menyimpan project
6. Sistem menampilkan project di list

**Alternative Flows:**
- **Update**: User klik edit, ubah data, save
- **Delete**: User klik delete, konfirmasi, sistem hapus

---

### UC-021: Manage Tasks (CRUD)

| Field | Value |
|-------|-------|
| **ID** | UC-021 |
| **Name** | Manage Tasks |
| **Actor** | User |
| **Preconditions** | User sudah login, Project exists |
| **Postconditions** | Task created/updated/deleted |

**Main Flow (Create):**
1. User membuka project atau Kanban board
2. User klik "Add Task" atau klik di kolom Kanban
3. User mengisi: title, description (optional), due date (optional), priority, labels
4. User klik Save
5. Sistem menyimpan task dengan status default (Backlog/Todo)
6. Task muncul di view

**Alternative Flows:**
- **Quick Add**: User ketik judul, tekan Enter (minimal input)
- **Inline Edit**: User klik task, edit langsung

---

### UC-023: View Kanban Board

| Field | Value |
|-------|-------|
| **ID** | UC-023 |
| **Name** | View Kanban Board |
| **Actor** | User |
| **Preconditions** | User sudah login, Project exists |
| **Postconditions** | Board displayed, Tasks organized by status |

**Main Flow:**
1. User memilih project
2. User memilih Kanban view
3. Sistem menampilkan board dengan kolom per status
4. User dapat drag-and-drop task antar kolom
5. Sistem update status task

**Alternative Flows:**
- **Filter**: User filter by label, priority, assignee
- **Collapse column**: User minimize kolom tertentu

---

### UC-030: Change Task Status

| Field | Value |
|-------|-------|
| **ID** | UC-030 |
| **Name** | Change Task Status |
| **Actor** | User |
| **Preconditions** | Task exists |
| **Postconditions** | Task status updated |

**Main Flow:**
1. User drag task ke kolom status baru (Kanban)
   - ATAU User klik dropdown status (List view)
2. Sistem update status
3. Sistem update UI

**State Transitions:**
```
Backlog → Todo → In Progress → Review → Done
                     ↓
                  Archived
```

---

### UC-041: Edit Page Content (Block Editor)

| Field | Value |
|-------|-------|
| **ID** | UC-041 |
| **Name** | Edit Page Content |
| **Actor** | User |
| **Preconditions** | Page exists, User sudah login |
| **Postconditions** | Page content updated, Auto-saved |

**Main Flow:**
1. User membuka page
2. Sistem menampilkan block editor dengan existing content
3. User mengetik untuk menambah/edit content
4. User menggunakan "/" untuk command menu (heading, list, etc)
5. Sistem auto-save setiap perubahan (debounced 1 detik)
6. User dapat drag-and-drop blocks untuk reorder

**Supported Block Types:**
- Paragraph
- Heading 1, 2, 3
- Bullet List
- Numbered List
- Todo (checkbox)
- Quote
- Code Block
- Divider

**Keyboard Shortcuts:**
- `Ctrl+B`: Bold
- `Ctrl+I`: Italic
- `Ctrl+Shift+S`: Strikethrough
- `Ctrl+E`: Inline Code
- `/`: Command menu

---

### UC-044: Search Pages

| Field | Value |
|-------|-------|
| **ID** | UC-044 |
| **Name** | Search Pages |
| **Actor** | User |
| **Preconditions** | User sudah login |
| **Postconditions** | Search results displayed |

**Main Flow:**
1. User klik search atau tekan `Ctrl+K`
2. Sistem menampilkan search modal
3. User mengetik query
4. Sistem melakukan full-text search
5. Sistem menampilkan hasil (title, preview, path)
6. User klik hasil untuk membuka page

---

### UC-052: Manage Transactions (CRUD)

| Field | Value |
|-------|-------|
| **ID** | UC-052 |
| **Name** | Manage Transactions |
| **Actor** | User |
| **Preconditions** | User login, Account dan Category exist |
| **Postconditions** | Transaction created/updated/deleted, Balance updated |

**Main Flow (Create):**
1. User membuka Finance section
2. User klik "Add Transaction"
3. User mengisi: type (income/expense), amount, date, category, account, description
4. User klik Save
5. Sistem menyimpan transaction (amount encrypted)
6. Sistem update account balance
7. Transaction muncul di list

**Validation:**
- Amount > 0
- Date tidak boleh di masa depan (warning only)
- Category wajib
- Account wajib

---

### UC-054: Manage Budgets

| Field | Value |
|-------|-------|
| **ID** | UC-054 |
| **Name** | Manage Budgets |
| **Actor** | User |
| **Preconditions** | Categories exist |
| **Postconditions** | Budget defined, Usage calculated |

**Main Flow:**
1. User membuka Budget section
2. User klik "Add Budget"
3. User mengisi: category, amount limit, period (monthly)
4. User klik Save
5. Sistem menyimpan budget
6. Sistem menghitung usage dari transactions

**Display:**
- Progress bar showing usage percentage
- Warning color jika > 80%
- Red jika > 100%

---

### UC-060: Process Recurring Transaction

| Field | Value |
|-------|-------|
| **ID** | UC-060 |
| **Name** | Process Recurring Transaction |
| **Actor** | System |
| **Preconditions** | Recurring transaction defined, Due date reached |
| **Postconditions** | New transaction created |

**Main Flow:**
1. System job runs daily (e.g., 00:00)
2. System checks recurring transactions with due date = today
3. For each: System creates new transaction
4. System updates next_due_date based on frequency
5. System logs event

---

**Document Status**: DRAFT
**Total Use Cases**: 38
**Next Review**: After Diagram completion
**Approver**: mrraihan
