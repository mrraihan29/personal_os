# PHASE 4: BACKEND IMPLEMENTATION PLAN
## Project: mrraihan Personal OS
## Version: 1.0
## Date: 2026-01-27

---

## 📋 TABLE OF CONTENTS

1. [Overview](#1-overview)
2. [Prerequisites](#2-prerequisites)
3. [Database Schema](#3-database-schema)
4. [Module Implementation Order](#4-module-implementation-order)
5. [Authentication Module](#5-authentication-module)
6. [Projects Module](#6-projects-module)
7. [Knowledge Base Module](#7-knowledge-base-module)
8. [Finance Module](#8-finance-module)
9. [Dashboard Module](#9-dashboard-module)
10. [Integration Strategy](#10-integration-strategy)
11. [Testing Strategy](#11-testing-strategy)
12. [Security Audit Checklist](#12-security-audit-checklist)

---

## 1. OVERVIEW

### 1.1 Phase Goals
Transform Phase 3 UI components into a fully functional application by implementing:
- Database schema using Drizzle ORM
- Server Actions for all CRUD operations
- Authentication with session management
- Data encryption for financial data
- Integration between frontend and backend

### 1.2 Key Principles
| Principle | Application |
|-----------|-------------|
| **Security First** | Implement auth & encryption before features |
| **Type Safety** | Drizzle + Zod end-to-end |
| **Incremental** | Complete one module before next |
| **Testable** | Each server action must be testable |

### 1.3 Technology Stack Reference
From Phase 1 Architecture:
- **ORM**: Drizzle ORM (PostgreSQL)
- **Validation**: Zod schemas
- **Auth**: Custom (Argon2id + HTTP-only cookies)
- **Encryption**: AES-256-GCM for financial data
- **Server Logic**: Next.js Server Actions

---

## 2. PREREQUISITES

### 2.1 Environment Setup
```bash
# Required environment variables
DATABASE_URL=postgresql://user:pass@localhost:5432/personal_os
SESSION_SECRET=<32-byte-random-string>
ENCRYPTION_KEY=<32-byte-random-string>
```

### 2.2 Dependencies to Install
```bash
npm install drizzle-orm postgres drizzle-kit
npm install argon2
npm install zod
npm install -D @types/pg
```

### 2.3 Drizzle Configuration
```typescript
// drizzle.config.ts
export default {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!
  }
}
```

---

## 3. DATABASE SCHEMA

### 3.1 Schema Files Structure
```
src/lib/db/
├── index.ts           # DB connection
├── schema.ts          # All table exports
└── schema/
    ├── auth.ts        # users, sessions, audit_logs
    ├── projects.ts    # projects, statuses, tasks, subtasks, labels, task_labels, comments
    ├── knowledge.ts   # kb_pages, kb_blocks, kb_tags, kb_page_tags
    └── finance.ts     # fin_accounts, fin_categories, fin_transactions, fin_budgets, fin_recurring
```

### 3.2 Entity Definitions (From Phase 2 ERD)

#### 3.2.1 Auth Schema
```typescript
// src/lib/db/schema/auth.ts{#auth-schema}

// USERS TABLE
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password_hash: text('password_hash').notNull(),
  name: varchar('name', { length: 100 }),
  failed_login_attempts: integer('failed_login_attempts').default(0),
  locked_until: timestamp('locked_until'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// SESSIONS TABLE
export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token_hash: text('token_hash').notNull().unique(),
  expires_at: timestamp('expires_at').notNull(),
  ip_address: varchar('ip_address', { length: 45 }),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// AUDIT LOGS TABLE
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 50 }).notNull(), // LOGIN, LOGOUT, LOGIN_FAILED, etc.
  entity_type: varchar('entity_type', { length: 50 }),
  entity_id: uuid('entity_id'),
  old_values: jsonb('old_values'),
  new_values: jsonb('new_values'),
  ip_address: varchar('ip_address', { length: 45 }),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});
```

#### 3.2.2 Projects Schema
```typescript
// src/lib/db/schema/projects.ts{#projects-schema}

// PROJECTS TABLE
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  color: varchar('color', { length: 7 }).default('#38DBFF'),
  is_archived: boolean('is_archived').default(false),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// STATUSES TABLE (per project)
export const statuses = pgTable('statuses', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).default('#F3F4F6'),
  sort_order: integer('sort_order').notNull(),
  is_done: boolean('is_done').default(false), // Marks completion status
});

// TASKS TABLE
export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  status_id: uuid('status_id').references(() => statuses.id, { onDelete: 'restrict' }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description'),
  priority: varchar('priority', { length: 20 }).default('none'), // none, low, medium, high, urgent
  due_date: date('due_date'),
  sort_order: integer('sort_order').notNull(),
  is_completed: boolean('is_completed').default(false),
  completed_at: timestamp('completed_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// SUBTASKS TABLE
export const subtasks = pgTable('subtasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  is_completed: boolean('is_completed').default(false),
  sort_order: integer('sort_order').notNull(),
});

// LABELS TABLE
export const labels = pgTable('labels', {
  id: uuid('id').defaultRandom().primaryKey(),
  project_id: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).notNull(),
});

// TASK_LABELS JUNCTION TABLE
export const taskLabels = pgTable('task_labels', {
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  label_id: uuid('label_id').references(() => labels.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.task_id, table.label_id] }),
}));

// COMMENTS TABLE
export const comments = pgTable('comments', {
  id: uuid('id').defaultRandom().primaryKey(),
  task_id: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text('content').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});
```

#### 3.2.3 Knowledge Base Schema
```typescript
// src/lib/db/schema/knowledge.ts{#knowledge-schema}

// KB_PAGES TABLE
export const kbPages = pgTable('kb_pages', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  parent_id: uuid('parent_id').references((): AnyPgColumn => kbPages.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  icon: varchar('icon', { length: 50 }),
  is_favorite: boolean('is_favorite').default(false),
  is_archived: boolean('is_archived').default(false),
  sort_order: integer('sort_order').default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  slugUserIdx: uniqueIndex('kb_pages_slug_user_idx').on(table.slug, table.user_id),
}));

// KB_BLOCKS TABLE
export const kbBlocks = pgTable('kb_blocks', {
  id: uuid('id').defaultRandom().primaryKey(),
  page_id: uuid('page_id').references(() => kbPages.id, { onDelete: 'cascade' }).notNull(),
  type: varchar('type', { length: 30 }).notNull(), // paragraph, heading1, heading2, heading3, bulletList, etc.
  content: jsonb('content').notNull(), // Flexible content structure
  sort_order: integer('sort_order').notNull(),
});

// KB_TAGS TABLE
export const kbTags = pgTable('kb_tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 7 }).default('#F3F4F6'),
});

// KB_PAGE_TAGS JUNCTION TABLE
export const kbPageTags = pgTable('kb_page_tags', {
  page_id: uuid('page_id').references(() => kbPages.id, { onDelete: 'cascade' }).notNull(),
  tag_id: uuid('tag_id').references(() => kbTags.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.page_id, table.tag_id] }),
}));
```

#### 3.2.4 Finance Schema
```typescript
// src/lib/db/schema/finance.ts{#finance-schema}

// FIN_ACCOUNTS TABLE
export const finAccounts = pgTable('fin_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 30 }).notNull(), // cash, bank, e-wallet, credit
  initial_balance: bigint('initial_balance', { mode: 'number' }).default(0), // In cents
  current_balance: bigint('current_balance', { mode: 'number' }).default(0), // Computed
  currency: varchar('currency', { length: 3 }).default('IDR'),
  icon: varchar('icon', { length: 50 }),
  color: varchar('color', { length: 7 }),
  is_active: boolean('is_active').default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// FIN_CATEGORIES TABLE
export const finCategories = pgTable('fin_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 10 }).notNull(), // income, expense
  icon: varchar('icon', { length: 50 }),
  color: varchar('color', { length: 7 }),
  parent_id: uuid('parent_id').references((): AnyPgColumn => finCategories.id, { onDelete: 'set null' }),
});

// FIN_TRANSACTIONS TABLE
export const finTransactions = pgTable('fin_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  account_id: uuid('account_id').references(() => finAccounts.id, { onDelete: 'restrict' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'restrict' }),
  type: varchar('type', { length: 10 }).notNull(), // income, expense, transfer
  amount_encrypted: bytea('amount_encrypted'), // AES-256-GCM encrypted
  amount_display: bigint('amount_display', { mode: 'number' }).notNull(), // Plain for calculations (in cents)
  description: varchar('description', { length: 500 }),
  date: date('date').notNull(),
  transfer_to_account_id: uuid('transfer_to_account_id').references(() => finAccounts.id),
  recurring_id: uuid('recurring_id'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// FIN_BUDGETS TABLE
export const finBudgets = pgTable('fin_budgets', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'cascade' }).notNull(),
  amount: bigint('amount', { mode: 'number' }).notNull(), // Budget limit in cents
  period: varchar('period', { length: 20 }).notNull(), // monthly, yearly
  start_date: date('start_date').notNull(),
  is_active: boolean('is_active').default(true),
});

// FIN_RECURRING TABLE
export const finRecurring = pgTable('fin_recurring', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  account_id: uuid('account_id').references(() => finAccounts.id, { onDelete: 'cascade' }).notNull(),
  category_id: uuid('category_id').references(() => finCategories.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 10 }).notNull(),
  amount: bigint('amount', { mode: 'number' }).notNull(),
  description: varchar('description', { length: 500 }),
  frequency: varchar('frequency', { length: 20 }).notNull(), // daily, weekly, monthly, yearly
  next_due_date: date('next_due_date').notNull(),
  end_date: date('end_date'),
  is_active: boolean('is_active').default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
});
```

### 3.3 Indexes Strategy (From Phase 2)
```sql
-- Performance indexes
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status_id ON tasks(status_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_fin_transactions_date ON fin_transactions(date);
CREATE INDEX idx_fin_transactions_account ON fin_transactions(account_id);
CREATE INDEX idx_kb_pages_user_id ON kb_pages(user_id);
CREATE INDEX idx_kb_pages_parent_id ON kb_pages(parent_id);

-- Full-text search
CREATE INDEX idx_kb_pages_search ON kb_pages USING GIN(to_tsvector('english', title));
```

---

## 4. MODULE IMPLEMENTATION ORDER

### 4.1 Dependency Graph
```
[1] Database Setup
    └── [2] Auth Module (security foundation)
           └── [3a] Projects Module
           └── [3b] Knowledge Module  
           └── [3c] Finance Module
                  └── [4] Dashboard Module (aggregation)
                         └── [5] Integration & Testing
```

### 4.2 Implementation Phases

| Phase | Module | Duration | Priority |
|-------|--------|----------|----------|
| **4.1** | Database + Migrations | Day 1 | P0 |
| **4.2** | Auth Module | Days 2-3 | P0 |
| **4.3** | Projects Module | Days 4-6 | P0 |
| **4.4** | Knowledge Module | Days 7-8 | P0 |
| **4.5** | Finance Module | Days 9-11 | P0 |
| **4.6** | Dashboard | Day 12 | P1 |
| **4.7** | Integration | Days 13-14 | P0 |

---

## 5. AUTHENTICATION MODULE

### 5.1 Security Service
```typescript
// src/lib/security/password.ts
export async function hashPassword(password: string): Promise<string>
export async function verifyPassword(password: string, hash: string): Promise<boolean>

// src/lib/security/session.ts
export function generateSessionToken(): string
export function hashSessionToken(token: string): string
export function createSession(userId: string, ip: string, userAgent: string): Promise<Session>
export function validateSession(token: string): Promise<User | null>
export function destroySession(token: string): Promise<void>

// src/lib/security/audit.ts
export async function logAudit(params: AuditLogParams): Promise<void>
```

### 5.2 Server Actions (From Sequence Diagram 1-2)
```typescript
// src/modules/auth/actions.ts

// LOGIN - Implements Sequence Diagram 1
'use server'
export async function login(data: LoginInput): Promise<ActionResult<User>>
// Steps:
// 1. Rate limit check (IP)
// 2. Validate input (Zod)
// 3. Fetch user by email
// 4. Check locked_until
// 5. Verify password (Argon2)
// 6. Reset/increment failed_login_attempts
// 7. Create session
// 8. Log audit event
// 9. Set HTTP-only cookie
// 10. Return user data

// LOGOUT
export async function logout(): Promise<ActionResult<void>>
// 1. Get session from cookie
// 2. Destroy session in DB
// 3. Log audit event
// 4. Clear cookie

// GET SESSION
export async function getSession(): Promise<User | null>
// 1. Get token from cookie
// 2. Validate session
// 3. Return user or null
```

### 5.3 Middleware
```typescript
// src/middleware.ts
// - Check session for protected routes
// - Redirect to /login if not authenticated
// - Pass through for public routes (/login, /api/health)
```

### 5.4 Zod Schemas
```typescript
// src/lib/validation/auth.ts
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(2).max(100),
});
```

---

## 6. PROJECTS MODULE

### 6.1 Server Actions
```typescript
// src/modules/projects/actions.ts

// Projects CRUD
export async function createProject(data: CreateProjectInput): Promise<ActionResult<Project>>
export async function updateProject(id: string, data: UpdateProjectInput): Promise<ActionResult<Project>>
export async function deleteProject(id: string): Promise<ActionResult<void>>
export async function getProjects(): Promise<Project[]>
export async function getProject(id: string): Promise<Project | null>

// Tasks CRUD
export async function createTask(data: CreateTaskInput): Promise<ActionResult<Task>>
export async function updateTask(id: string, data: UpdateTaskInput): Promise<ActionResult<Task>>
export async function deleteTask(id: string): Promise<ActionResult<void>>
export async function getTasks(projectId: string): Promise<Task[]>

// Kanban Actions (From Sequence Diagram 4)
export async function updateTaskStatus(taskId: string, statusId: string, sortOrder: number): Promise<ActionResult<Task>>
// Steps:
// 1. Begin transaction
// 2. Lock task row (FOR UPDATE)
// 3. Update status_id and sort_order
// 4. Check if status.is_done
// 5. Update is_completed and completed_at accordingly
// 6. Commit transaction
// 7. Revalidate path

// Subtasks
export async function createSubtask(taskId: string, title: string): Promise<ActionResult<Subtask>>
export async function toggleSubtask(id: string): Promise<ActionResult<Subtask>>
export async function deleteSubtask(id: string): Promise<ActionResult<void>>

// Labels
export async function createLabel(projectId: string, data: CreateLabelInput): Promise<ActionResult<Label>>
export async function attachLabel(taskId: string, labelId: string): Promise<ActionResult<void>>
export async function detachLabel(taskId: string, labelId: string): Promise<ActionResult<void>>
```

### 6.2 Zod Schemas
```typescript
// src/lib/validation/projects.ts
export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  priority: z.enum(['none', 'low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().optional(),
  statusId: z.string().uuid().optional(),
});
```

---

## 7. KNOWLEDGE BASE MODULE

### 7.1 Server Actions
```typescript
// src/modules/knowledge/actions.ts

// Pages CRUD
export async function createPage(data: CreatePageInput): Promise<ActionResult<Page>>
export async function updatePage(id: string, data: UpdatePageInput): Promise<ActionResult<Page>>
export async function deletePage(id: string): Promise<ActionResult<void>>
export async function getPages(): Promise<PageTree[]>
export async function getPage(slug: string): Promise<PageWithBlocks | null>

// Blocks (From Sequence Diagram 5)
export async function saveBlocks(pageId: string, blocks: BlockInput[]): Promise<ActionResult<void>>
// Steps:
// 1. Validate session
// 2. Parse blocks JSON
// 3. Begin transaction
// 4. DELETE all existing blocks for page
// 5. INSERT new blocks in order
// 6. UPDATE page.updated_at
// 7. Commit transaction

// Search (From Sequence Diagram 9)
export async function searchPages(query: string): Promise<SearchResult[]>
// PostgreSQL full-text search with ts_headline for highlighting

// Tags
export async function createTag(name: string, color: string): Promise<ActionResult<Tag>>
export async function attachTag(pageId: string, tagId: string): Promise<ActionResult<void>>
export async function detachTag(pageId: string, tagId: string): Promise<ActionResult<void>>
```

### 7.2 Zod Schemas
```typescript
// src/lib/validation/knowledge.ts
export const createPageSchema = z.object({
  title: z.string().min(1).max(255),
  parentId: z.string().uuid().optional(),
  icon: z.string().optional(),
});

export const blockSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['paragraph', 'heading1', 'heading2', 'heading3', 'bulletList', 'numberedList', 'todo', 'quote', 'code', 'divider']),
  content: z.record(z.any()),
  sortOrder: z.number().int(),
});
```

---

## 8. FINANCE MODULE

### 8.1 Encryption Service
```typescript
// src/lib/security/encryption.ts
const ALGORITHM = 'aes-256-gcm';

export function encrypt(text: string): { encrypted: Buffer; iv: Buffer; tag: Buffer }
export function decrypt(encrypted: Buffer, iv: Buffer, tag: Buffer): string
```

### 8.2 Server Actions (From Sequence Diagrams 6-7)
```typescript
// src/modules/finance/actions.ts

// Accounts CRUD
export async function createAccount(data: CreateAccountInput): Promise<ActionResult<Account>>
export async function updateAccount(id: string, data: UpdateAccountInput): Promise<ActionResult<Account>>
export async function deleteAccount(id: string): Promise<ActionResult<void>>
export async function getAccounts(): Promise<Account[]>

// Categories CRUD
export async function createCategory(data: CreateCategoryInput): Promise<ActionResult<Category>>
export async function getCategories(): Promise<Category[]>

// Transactions (From Sequence Diagram 6)
export async function createTransaction(data: CreateTransactionInput): Promise<ActionResult<Transaction>>
// Steps:
// 1. Verify session
// 2. Convert amount to cents (BigInt)
// 3. Encrypt amount
// 4. Begin transaction
// 5. INSERT fin_transactions
// 6. Calculate new balance
// 7. UPDATE fin_accounts.current_balance
// 8. Commit transaction
// 9. Revalidate path

export async function getTransactions(filters: TransactionFilters): Promise<Transaction[]>
export async function deleteTransaction(id: string): Promise<ActionResult<void>>

// Budgets
export async function createBudget(data: CreateBudgetInput): Promise<ActionResult<Budget>>
export async function getBudgets(): Promise<BudgetWithUsage[]>

// Recurring (From Sequence Diagram 7)
export async function createRecurring(data: CreateRecurringInput): Promise<ActionResult<Recurring>>
export async function processRecurringTransactions(): Promise<void> // CRON job
// Steps:
// 1. Fetch active recurring WHERE next_due_date <= TODAY
// 2. For each:
//    a. Encrypt amount
//    b. INSERT transaction
//    c. Update account balance
//    d. Calculate next_due_date based on frequency
//    e. If next_due_date > end_date, set is_active = false
//    f. Else UPDATE next_due_date
// 3. Log job summary
```

### 8.3 Zod Schemas
```typescript
// src/lib/validation/finance.ts
export const createAccountSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['cash', 'bank', 'e-wallet', 'credit']),
  initialBalance: z.number().default(0),
  currency: z.string().length(3).default('IDR'),
});

export const createTransactionSchema = z.object({
  accountId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  type: z.enum(['income', 'expense', 'transfer']),
  amount: z.number().positive(),
  description: z.string().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  transferToAccountId: z.string().uuid().optional(),
});
```

---

## 9. DASHBOARD MODULE

### 9.1 Aggregation Queries (From Sequence Diagram 8)
```typescript
// src/modules/dashboard/queries.ts

// Parallel fetch with caching
export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [tasks, financial, notes, calendar] = await Promise.all([
    getTodaysTasks(userId),
    getFinancialSummary(userId),
    getRecentNotes(userId),
    getUpcomingTasks(userId),
  ]);
  
  return { tasks, financial, notes, calendar };
}

// Individual queries with unstable_cache
export async function getTodaysTasks(userId: string): Promise<Task[]>
// Cache: 60 seconds
// Query: SELECT * FROM tasks WHERE due_date = TODAY AND is_completed = false

export async function getFinancialSummary(userId: string): Promise<FinancialSummary>
// Query: SELECT SUM(amount_display) grouped by type WHERE date >= MONTH_START

export async function getRecentNotes(userId: string): Promise<Page[]>
// Query: SELECT * FROM kb_pages ORDER BY updated_at DESC LIMIT 5

export async function getUpcomingTasks(userId: string): Promise<Task[]>
// Query: SELECT * FROM tasks WHERE due_date BETWEEN TODAY AND TODAY+7
```

---

## 10. INTEGRATION STRATEGY

### 10.1 Connecting UI to Backend

| Component | Server Action | Data Fetching |
|-----------|---------------|---------------|
| `Sidebar` | - | `getSession()` for user info |
| `DashboardPage` | - | `getDashboardData()` |
| `TasksWidget` | `toggleTask()` | Included in dashboard |
| `KanbanView` | `updateTaskStatus()` | `getTasks()` |
| `Editor` | `saveBlocks()` | `getPage()` |
| `TransactionList` | `createTransaction()` | `getTransactions()` |

### 10.2 State Management
```typescript
// Optimistic UI pattern (From Sequence Diagram 3)
// 1. Update Zustand store immediately
// 2. Call server action
// 3. On success: replace optimistic with real data
// 4. On error: rollback and show toast
```

### 10.3 Path Revalidation Strategy
```typescript
// After mutations, call revalidatePath:
revalidatePath('/dashboard')        // After task completion
revalidatePath('/projects/[id]')    // After task update
revalidatePath('/knowledge/[slug]') // After page save
revalidatePath('/finance')          // After transaction
```

---

## 11. TESTING STRATEGY

### 11.1 Unit Tests
```
src/lib/security/__tests__/
├── password.test.ts    # Argon2 hashing
├── encryption.test.ts  # AES encryption
└── session.test.ts     # Token generation

src/lib/validation/__tests__/
├── auth.test.ts
├── projects.test.ts
├── knowledge.test.ts
└── finance.test.ts
```

### 11.2 Integration Tests
```
__tests__/
├── auth.integration.test.ts     # Login/logout flow
├── projects.integration.test.ts # CRUD operations
└── finance.integration.test.ts  # Transaction + balance
```

### 11.3 E2E Tests (Browser)
```
e2e/
├── login.spec.ts         # Auth flow
├── kanban.spec.ts        # Drag and drop
├── editor.spec.ts        # Block editing
└── transaction.spec.ts   # Create/view transactions
```

---

## 12. SECURITY AUDIT CHECKLIST

### 12.1 Authentication
- [ ] Passwords hashed with Argon2id (memory: 64MB, iterations: 3)
- [ ] Session tokens cryptographically random (32 bytes)
- [ ] Session tokens hashed before storage
- [ ] HTTP-only, Secure, SameSite=Lax cookies
- [ ] Session expiry (7 days default)
- [ ] Brute force protection (5 attempts / 15 min lock)
- [ ] Audit logging for all auth events

### 12.2 Authorization
- [ ] All server actions check session
- [ ] User can only access own data (user_id filter)
- [ ] No direct object references without ownership check

### 12.3 Data Protection
- [ ] Financial amounts encrypted (AES-256-GCM)
- [ ] No sensitive data in URL params
- [ ] Input validation on all endpoints (Zod)
- [ ] SQL injection prevented (parameterized queries via Drizzle)
- [ ] XSS prevented (React auto-escaping)

### 12.4 Headers & Transport
- [ ] HTTPS only
- [ ] HSTS header
- [ ] CSP header
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff

---

## APPENDIX: FILE STRUCTURE

```
src/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx
│   ├── (protected)/
│   │   ├── dashboard/page.tsx
│   │   ├── projects/page.tsx
│   │   ├── projects/[id]/page.tsx
│   │   ├── knowledge/page.tsx
│   │   ├── knowledge/[slug]/page.tsx
│   │   └── finance/page.tsx
│   ├── api/
│   │   └── cron/recurring/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/         # Phase 3 UI (already done)
├── lib/
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema.ts
│   │   └── schema/
│   ├── security/
│   │   ├── password.ts
│   │   ├── encryption.ts
│   │   ├── session.ts
│   │   └── audit.ts
│   ├── validation/
│   │   ├── auth.ts
│   │   ├── projects.ts
│   │   ├── knowledge.ts
│   │   └── finance.ts
│   └── utils.ts
├── modules/
│   ├── auth/
│   │   ├── actions.ts
│   │   └── queries.ts
│   ├── projects/
│   │   ├── actions.ts
│   │   └── queries.ts
│   ├── knowledge/
│   │   ├── actions.ts
│   │   └── queries.ts
│   ├── finance/
│   │   ├── actions.ts
│   │   └── queries.ts
│   └── dashboard/
│       └── queries.ts
└── middleware.ts
```

---

**Document Status**: COMPLETE
**Last Updated**: 2026-01-27
**Ready for**: Implementation
