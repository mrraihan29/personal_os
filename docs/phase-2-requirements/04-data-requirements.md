# DATA REQUIREMENTS DOCUMENT
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

---

## 1. OVERVIEW

Dokumen ini mendefinisikan semua entitas data, atribut, relasi, dan aturan validasi untuk sistem "mrraihan Personal OS".

**Database Engine**: PostgreSQL 16
**ORM**: Drizzle ORM
**Primary Key Strategy**: UUID (untuk security dan distributed-ready)
**Timestamp Strategy**: `created_at`, `updated_at` pada semua tabel (TIMESTAMPTZ)
**Soft Delete**: `deleted_at` pada entitas utama

---

## 2. ENTITY DEFINITIONS

### 2.1 Core Entities

#### users
Menyimpan data pengguna sistem.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Primary key |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Email login |
| password_hash | TEXT | NOT NULL | Argon2 hashed password |
| name | VARCHAR(100) | NOT NULL | Display name |
| avatar_url | TEXT | NULLABLE | Profile image URL |
| failed_login_attempts | INTEGER | DEFAULT 0 | Counter for rate limiting |
| locked_until | TIMESTAMPTZ | NULLABLE | Account lock expiry |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_users_email` ON email (UNIQUE)

---

#### sessions
Menyimpan session login aktif.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Session ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| token_hash | TEXT | NOT NULL | Hashed session token |
| expires_at | TIMESTAMPTZ | NOT NULL | Expiry time |
| ip_address | INET | NULLABLE | Client IP |
| user_agent | TEXT | NULLABLE | Browser info |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

**Indexes:**
- `idx_sessions_user_id` ON user_id
- `idx_sessions_expires` ON expires_at

**Foreign Keys:**
- `user_id` → `users.id` ON DELETE CASCADE

---

#### audit_logs
Mencatat aktivitas penting untuk keamanan.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Log ID |
| user_id | UUID | FK → users.id, NULLABLE | Actor (null for system) |
| action | VARCHAR(50) | NOT NULL | Action type (LOGIN, LOGOUT, CREATE, UPDATE, DELETE) |
| resource_type | VARCHAR(50) | NOT NULL | Entity type affected |
| resource_id | UUID | NULLABLE | Entity ID |
| ip_address | INET | NULLABLE | Client IP |
| metadata | JSONB | NULLABLE | Additional details |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Event timestamp |

**Indexes:**
- `idx_audit_user` ON user_id
- `idx_audit_created` ON created_at DESC

---

### 2.2 Project Management Entities

#### projects
Container untuk tasks.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Project ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| name | VARCHAR(100) | NOT NULL | Project name |
| description | TEXT | NULLABLE | Project description |
| color | VARCHAR(7) | NOT NULL, DEFAULT '#3B82F6' | Hex color code |
| icon | VARCHAR(50) | NULLABLE | Icon identifier |
| sort_order | INTEGER | DEFAULT 0 | Display order |
| is_archived | BOOLEAN | DEFAULT FALSE | Archive status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |
| deleted_at | TIMESTAMPTZ | NULLABLE | Soft delete |

**Indexes:**
- `idx_projects_user` ON user_id

---

#### task_statuses
Definisi status untuk workflow.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Status ID |
| project_id | UUID | FK → projects.id, NOT NULL | Parent project |
| name | VARCHAR(50) | NOT NULL | Status name |
| color | VARCHAR(7) | NOT NULL | Hex color |
| sort_order | INTEGER | DEFAULT 0 | Column order in Kanban |
| is_done | BOOLEAN | DEFAULT FALSE | Marks completion status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |

**Default Statuses** (per project):
1. Backlog
2. Todo
3. In Progress
4. Review
5. Done (is_done=true)

---

#### task_labels
Label/tag untuk tasks.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Label ID |
| project_id | UUID | FK → projects.id, NOT NULL | Parent project |
| name | VARCHAR(30) | NOT NULL | Label name |
| color | VARCHAR(7) | NOT NULL | Hex color |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

#### tasks
Individual task items.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Task ID |
| project_id | UUID | FK → projects.id, NOT NULL | Parent project |
| status_id | UUID | FK → task_statuses.id, NOT NULL | Current status |
| parent_task_id | UUID | FK → tasks.id, NULLABLE | Parent (for subtasks) |
| title | VARCHAR(200) | NOT NULL | Task title |
| description | TEXT | NULLABLE | Markdown content |
| priority | SMALLINT | DEFAULT 0 | 0=none, 1=low, 2=medium, 3=high, 4=urgent |
| due_date | DATE | NULLABLE | Deadline |
| due_time | TIME | NULLABLE | Specific time |
| estimated_minutes | INTEGER | NULLABLE | Time estimate |
| actual_minutes | INTEGER | NULLABLE | Time tracked |
| sort_order | INTEGER | DEFAULT 0 | Order within status |
| is_completed | BOOLEAN | DEFAULT FALSE | Completion flag |
| completed_at | TIMESTAMPTZ | NULLABLE | When completed |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |
| deleted_at | TIMESTAMPTZ | NULLABLE | Soft delete |

**Indexes:**
- `idx_tasks_project` ON project_id
- `idx_tasks_status` ON status_id
- `idx_tasks_due` ON due_date
- `idx_tasks_parent` ON parent_task_id

---

#### task_label_assignments
Many-to-many: tasks ↔ labels.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| task_id | UUID | FK → tasks.id, NOT NULL | |
| label_id | UUID | FK → task_labels.id, NOT NULL | |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |

**Primary Key**: (task_id, label_id)

---

#### task_comments
Comments on tasks.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Comment ID |
| task_id | UUID | FK → tasks.id, NOT NULL | Parent task |
| user_id | UUID | FK → users.id, NOT NULL | Author |
| content | TEXT | NOT NULL | Markdown content |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

### 2.3 Knowledge Base Entities

#### kb_pages
Knowledge base pages.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Page ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| parent_page_id | UUID | FK → kb_pages.id, NULLABLE | Parent page (for nesting) |
| title | VARCHAR(200) | NOT NULL | Page title |
| icon | VARCHAR(50) | NULLABLE | Emoji or icon |
| cover_image_url | TEXT | NULLABLE | Header image |
| sort_order | INTEGER | DEFAULT 0 | Order among siblings |
| is_favorite | BOOLEAN | DEFAULT FALSE | Pinned status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |
| deleted_at | TIMESTAMPTZ | NULLABLE | Soft delete |

**Indexes:**
- `idx_pages_user` ON user_id
- `idx_pages_parent` ON parent_page_id
- Full-text search index on title

---

#### kb_blocks
Content blocks within pages (Notion-style).

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Block ID |
| page_id | UUID | FK → kb_pages.id, NOT NULL | Parent page |
| parent_block_id | UUID | FK → kb_blocks.id, NULLABLE | Parent block (nested) |
| type | VARCHAR(30) | NOT NULL | Block type (paragraph, heading1, etc) |
| content | JSONB | NOT NULL | Block content data |
| sort_order | INTEGER | DEFAULT 0 | Order within parent |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

**Block Types:**
- paragraph, heading1, heading2, heading3
- bulletList, numberedList, todoList
- quote, codeBlock, divider
- image, callout

**Content JSONB Structure:**
```json
{
  "text": "Content here",
  "marks": [{ "type": "bold" }, { "type": "italic" }],
  "checked": true  // for todo
}
```

---

#### kb_page_tags
Tags for pages.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Tag ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| name | VARCHAR(50) | NOT NULL | Tag name |
| color | VARCHAR(7) | NULLABLE | Hex color |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

#### kb_page_tag_assignments
Many-to-many: pages ↔ tags.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| page_id | UUID | FK → kb_pages.id, NOT NULL | |
| tag_id | UUID | FK → kb_page_tags.id, NOT NULL | |

**Primary Key**: (page_id, tag_id)

---

### 2.4 Finance Entities

#### fin_accounts
Financial accounts (wallet, bank, e-wallet).

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Account ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| name | VARCHAR(100) | NOT NULL | Account name |
| type | VARCHAR(20) | NOT NULL | cash, bank, e-wallet, credit |
| icon | VARCHAR(50) | NULLABLE | Icon identifier |
| color | VARCHAR(7) | NOT NULL | Hex color |
| initial_balance | BIGINT | DEFAULT 0 | Starting balance (cents) |
| current_balance | BIGINT | DEFAULT 0 | Calculated balance (cents) |
| is_archived | BOOLEAN | DEFAULT FALSE | Archive status |
| sort_order | INTEGER | DEFAULT 0 | Display order |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

**Note**: Amounts stored as BIGINT in cents/smallest unit untuk menghindari floating point issues.

---

#### fin_categories
Transaction categories.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Category ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| parent_category_id | UUID | FK → fin_categories.id, NULLABLE | Parent (for sub-categories) |
| name | VARCHAR(50) | NOT NULL | Category name |
| type | VARCHAR(10) | NOT NULL | income, expense |
| icon | VARCHAR(50) | NULLABLE | Icon identifier |
| color | VARCHAR(7) | NOT NULL | Hex color |
| sort_order | INTEGER | DEFAULT 0 | Display order |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

#### fin_transactions
Individual transactions.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Transaction ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| account_id | UUID | FK → fin_accounts.id, NOT NULL | Source account |
| category_id | UUID | FK → fin_categories.id, NOT NULL | Category |
| type | VARCHAR(10) | NOT NULL | income, expense, transfer |
| amount | BYTEA | NOT NULL | Encrypted amount (BIGINT in cents) |
| amount_display | BIGINT | NOT NULL | Amount for queries (redundant but needed) |
| date | DATE | NOT NULL | Transaction date |
| description | VARCHAR(255) | NULLABLE | Note |
| transfer_to_account_id | UUID | FK → fin_accounts.id, NULLABLE | For transfers |
| recurring_id | UUID | FK → fin_recurring.id, NULLABLE | Source recurring |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |
| deleted_at | TIMESTAMPTZ | NULLABLE | Soft delete |

**Indexes:**
- `idx_trans_user_date` ON (user_id, date DESC)
- `idx_trans_account` ON account_id
- `idx_trans_category` ON category_id

---

#### fin_budgets
Budget definitions per category.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Budget ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| category_id | UUID | FK → fin_categories.id, NOT NULL | Target category |
| amount | BIGINT | NOT NULL | Budget limit (cents) |
| period | VARCHAR(20) | NOT NULL | monthly, weekly, yearly |
| start_date | DATE | NOT NULL | Period start |
| is_active | BOOLEAN | DEFAULT TRUE | Active status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

#### fin_recurring
Recurring transaction definitions.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Recurring ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| account_id | UUID | FK → fin_accounts.id, NOT NULL | Account |
| category_id | UUID | FK → fin_categories.id, NOT NULL | Category |
| type | VARCHAR(10) | NOT NULL | income, expense |
| amount | BIGINT | NOT NULL | Amount (cents) |
| description | VARCHAR(255) | NULLABLE | Note |
| frequency | VARCHAR(20) | NOT NULL | daily, weekly, monthly, yearly |
| next_due_date | DATE | NOT NULL | Next occurrence |
| end_date | DATE | NULLABLE | Optional end date |
| is_active | BOOLEAN | DEFAULT TRUE | Active status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

### 2.5 Dashboard Entities

#### dashboard_widgets
User's dashboard widget configuration.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, NOT NULL | Widget instance ID |
| user_id | UUID | FK → users.id, NOT NULL | Owner |
| widget_type | VARCHAR(50) | NOT NULL | tasks_today, financial_summary, etc |
| position_x | INTEGER | NOT NULL | Grid column |
| position_y | INTEGER | NOT NULL | Grid row |
| width | INTEGER | DEFAULT 1 | Grid width |
| height | INTEGER | DEFAULT 1 | Grid height |
| config | JSONB | NULLABLE | Widget-specific settings |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | |

---

## 3. RELATIONSHIP SUMMARY

```mermaid
erDiagram
    users ||--o{ sessions : has
    users ||--o{ audit_logs : generates
    users ||--o{ projects : owns
    users ||--o{ kb_pages : owns
    users ||--o{ fin_accounts : owns
    users ||--o{ fin_transactions : owns
    users ||--o{ dashboard_widgets : has
    
    projects ||--o{ task_statuses : defines
    projects ||--o{ task_labels : has
    projects ||--o{ tasks : contains
    
    tasks }o--|| task_statuses : has
    tasks }o--o{ task_labels : tagged
    tasks ||--o{ tasks : subtasks
    tasks ||--o{ task_comments : has
    
    kb_pages ||--o{ kb_pages : nested
    kb_pages ||--o{ kb_blocks : contains
    kb_pages }o--o{ kb_page_tags : tagged
    
    fin_accounts ||--o{ fin_transactions : records
    fin_categories ||--o{ fin_transactions : categorizes
    fin_categories ||--o{ fin_budgets : budgeted
    fin_accounts ||--o{ fin_recurring : defines
```

---

## 4. VALIDATION RULES

### 4.1 Users
- Email: Valid email format, max 255 chars
- Password: Min 8 chars, hashed before storage
- Name: 1-100 chars

### 4.2 Tasks
- Title: 1-200 chars, required
- Priority: 0-4 (enum)
- Due date: Valid date

### 4.3 Finance
- Amount: Positive integer (stored in cents)
- Type: "income" | "expense" | "transfer"
- Date: Valid date, not more than 1 year in future (warning)

---

## 5. DATA SOURCES

| Entity | Source | Notes |
|--------|--------|-------|
| users | User registration | Single user for v1 |
| transactions | User input | Manual entry |
| tasks | User input | Manual entry |
| kb_blocks | Block editor | Auto-saved |
| recurring | System job | Auto-generated |

---

**Document Status**: DRAFT
**Total Entities**: 18
**Next Review**: After ERD diagram completion
**Approver**: mrraihan
