# SEQUENCE DIAGRAMS
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

> Menggambarkan interaksi antar komponen sistem secara kronologis untuk setiap use case kritis.

---

## 1. Authentication: Login Flow

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant M as Middleware
    participant A as Auth API
    participant V as Validator (Zod)
    participant S as Security Service
    participant DB as PostgreSQL
    participant AL as Audit Logger
    
    U->>+M: POST /api/auth/login
    M->>M: Check rate limit (IP)
    
    alt Rate limit exceeded
        M-->>U: 429 Too Many Requests
    end
    
    M->>+A: Forward request
    A->>+V: Validate input schema
    V-->>-A: {email, password}
    
    A->>+DB: SELECT user WHERE email
    DB-->>-A: User record (or null)
    
    alt User not found
        A->>+AL: Log failed attempt
        AL-->>-A: Logged
        A-->>U: 401 Invalid credentials
    end
    
    A->>+DB: Check locked_until
    
    alt Account locked
        A-->>U: 403 Account locked (countdown)
    end
    
    A->>+S: Verify password (Argon2)
    S->>S: Compare hash
    
    alt Invalid password
        S-->>A: false
        A->>+DB: INCREMENT failed_login_attempts
        DB-->>-A: Updated
        
        alt failed_attempts >= 5
            A->>+DB: SET locked_until = NOW() + 15min
            DB-->>-A: Locked
        end
        
        A->>+AL: Log failed login
        AL-->>-A: Logged
        A-->>U: 401 Invalid credentials
    end
    
    S-->>-A: true (password valid)
    
    A->>+DB: RESET failed_login_attempts = 0
    DB-->>-A: Reset
    
    A->>+S: Create session token
    S->>S: Generate secure random
    S->>S: Hash token
    S-->>-A: {token, tokenHash}
    
    A->>+DB: INSERT session
    Note over DB: id, user_id, token_hash,<br/>expires_at, ip, user_agent
    DB-->>-A: Session created
    
    A->>+AL: Log successful login
    Note over AL: action=LOGIN,<br/>user_id, ip, timestamp
    AL-->>-A: Logged
    
    A->>A: Set HTTP-only cookie
    A-->>-M: 200 OK + Set-Cookie
    M-->>-U: Redirect to /dashboard
```

---

## 2. Authentication: Session Validation

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant M as Auth Middleware
    participant DB as PostgreSQL
    participant P as Protected Route
    
    U->>+M: Request protected resource
    Note over U,M: Cookie: session_token
    
    M->>M: Extract token from cookie
    
    alt No token present
        M-->>U: 401 Redirect to /login
    end
    
    M->>M: Hash token
    M->>+DB: SELECT session WHERE token_hash
    DB-->>-M: Session record (or null)
    
    alt Session not found
        M->>M: Clear cookie
        M-->>U: 401 Redirect to /login
    end
    
    M->>M: Check expires_at
    
    alt Session expired
        M->>+DB: DELETE session
        DB-->>-M: Deleted
        M->>M: Clear cookie
        M-->>U: 401 Session expired
    end
    
    M->>+DB: SELECT user WHERE id = session.user_id
    DB-->>-M: User record
    
    M->>M: Attach user to request context
    M->>+P: Forward to route handler
    P->>P: Process request
    P-->>-M: Response
    M-->>-U: Protected content
```

---

## 3. Task Management: Create Task with Optimistic UI

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant UI as React UI
    participant S as Zustand Store
    participant SA as Server Action
    participant V as Validator (Zod)
    participant DB as PostgreSQL
    
    U->>+UI: Click "Add Task"
    UI->>UI: Show task form
    U->>UI: Fill form & submit
    
    UI->>+S: Optimistic update
    Note over S: Add temp task with<br/>optimisticId, isPending=true
    S-->>-UI: UI updated immediately
    
    UI->>+SA: createTask(data)
    SA->>+V: Validate TaskSchema
    
    alt Validation failed
        V-->>SA: ZodError
        SA-->>UI: {error: "Validation failed"}
        UI->>+S: Rollback optimistic
        S-->>-UI: Remove temp task
        UI-->>U: Show error toast
    end
    
    V-->>-SA: Valid data
    
    SA->>SA: Get user from session
    SA->>+DB: SELECT project WHERE id
    DB-->>-SA: Project exists
    
    SA->>+DB: SELECT MAX(sort_order) WHERE status_id
    DB-->>-SA: Current max order
    
    SA->>+DB: INSERT task
    Note over DB: id (UUID), project_id,<br/>status_id, title, sort_order+1
    DB-->>-SA: New task record
    
    SA->>SA: revalidatePath('/projects/[id]')
    SA-->>-UI: {success: true, task: newTask}
    
    UI->>+S: Replace optimistic with real
    Note over S: Remove temp, add real task<br/>isPending=false
    S-->>-UI: State updated
    
    UI-->>-U: Show success, task visible
```

---

## 4. Task Management: Drag & Drop Status Change

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant DND as DnD Kit
    participant UI as React UI
    participant S as Zustand Store
    participant SA as Server Action
    participant DB as PostgreSQL
    
    U->>+DND: Drag task card
    DND->>DND: Track drag state
    DND->>UI: Show drag preview
    
    U->>DND: Drop on new column
    DND->>+UI: onDragEnd event
    
    UI->>UI: Calculate new sort_order
    Note over UI: Insert position based<br/>on drop index
    
    UI->>+S: Optimistic update
    Note over S: Move task to new status,<br/>update sort_order
    S-->>-UI: UI reflects change
    
    UI->>+SA: updateTaskStatus(taskId, statusId, sortOrder)
    
    SA->>+DB: BEGIN TRANSACTION
    
    SA->>DB: SELECT task WHERE id FOR UPDATE
    DB-->>SA: Task locked
    
    SA->>DB: UPDATE task SET status_id, sort_order
    DB-->>SA: Updated
    
    SA->>DB: SELECT status WHERE id
    DB-->>SA: Status (check is_done)
    
    alt Status is_done = true
        SA->>DB: UPDATE task SET is_completed=true, completed_at=NOW()
        DB-->>SA: Updated
    else Status is_done = false
        SA->>DB: UPDATE task SET is_completed=false, completed_at=NULL
        DB-->>SA: Updated
    end
    
    SA->>DB: COMMIT
    DB-->>-SA: Transaction complete
    
    SA->>SA: revalidatePath
    SA-->>-UI: {success: true}
    
    UI->>+S: Confirm state
    S-->>-UI: State synced
    UI-->>-DND: Drag complete
    DND-->>-U: Visual feedback
```

---

## 5. Knowledge Base: Block Editor Auto-Save

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant E as Editor (Novel.js)
    participant D as Debounce (1s)
    participant S as Zustand Store
    participant SA as Server Action
    participant DB as PostgreSQL
    
    U->>+E: Type in block
    E->>E: Update local state
    E->>+D: Trigger save (debounced)
    D->>D: Reset timer
    
    U->>E: Continue typing...
    E->>D: Trigger save (debounced)
    D->>D: Reset timer (restart 1s)
    
    Note over D: User stops typing...<br/>1 second passes
    
    D->>+S: Set saving=true
    S-->>-D: UI shows "Saving..."
    
    D->>+SA: saveBlocks(pageId, blocks)
    
    SA->>SA: Validate session
    SA->>SA: Parse blocks JSON
    
    SA->>+DB: BEGIN TRANSACTION
    
    SA->>DB: DELETE blocks WHERE page_id
    Note over DB: Clear old blocks
    DB-->>SA: Deleted
    
    loop For each block
        SA->>DB: INSERT block
        Note over DB: id, page_id, type,<br/>content (JSONB), sort_order
        DB-->>SA: Inserted
    end
    
    SA->>DB: UPDATE kb_pages SET updated_at = NOW()
    DB-->>SA: Updated
    
    SA->>DB: COMMIT
    DB-->>-SA: Transaction complete
    
    SA-->>-D: {success: true, savedAt: timestamp}
    
    D->>+S: Set saving=false, lastSaved=now
    S-->>-D: Updated
    
    D-->>-E: Save complete
    E-->>-U: Show "Saved" indicator
```

---

## 6. Finance: Create Transaction with Encryption

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant UI as Transaction Form
    participant V as Validator (Zod)
    participant SA as Server Action
    participant E as Encryption Service
    participant DB as PostgreSQL
    participant B as Balance Calculator
    
    U->>+UI: Fill transaction form
    Note over UI: type, amount, date,<br/>category, account, note
    
    U->>UI: Click Save
    
    UI->>+V: Validate TransactionSchema
    
    alt Validation failed
        V-->>UI: ZodError
        UI-->>U: Show field errors
    end
    
    V-->>-UI: Valid data
    
    UI->>+SA: createTransaction(data)
    
    SA->>SA: Verify session
    SA->>SA: Convert amount to cents (BigInt)
    
    SA->>+E: Encrypt amount
    E->>E: Generate IV
    E->>E: AES-256-GCM encrypt
    E-->>-SA: {encrypted: Buffer, iv}
    
    SA->>+DB: BEGIN TRANSACTION
    
    SA->>DB: INSERT fin_transactions
    Note over DB: amount (encrypted BYTEA),<br/>amount_display (plain BigInt)
    DB-->>SA: Transaction created
    
    SA->>+B: Calculate new balance
    B->>DB: SELECT SUM(amount_display) WHERE account_id GROUP BY type
    DB-->>B: Income total, Expense total
    B->>B: Balance = initial + income - expense
    B-->>-SA: New balance
    
    SA->>DB: UPDATE fin_accounts SET current_balance
    DB-->>SA: Updated
    
    SA->>DB: COMMIT
    DB-->>-SA: Transaction complete
    
    SA->>SA: revalidatePath('/finance')
    SA-->>-UI: {success: true, transaction}
    
    UI->>UI: Close form
    UI->>UI: Update list
    UI-->>-U: Show success toast
```

---

## 7. Finance: Process Recurring Transactions (System Job)

```mermaid
sequenceDiagram
    autonumber
    participant C as CRON Scheduler
    participant J as Job Handler
    participant DB as PostgreSQL
    participant E as Encryption Service
    participant L as Logger
    
    C->>+J: Trigger daily job (00:00 UTC)
    
    J->>+DB: SELECT * FROM fin_recurring<br/>WHERE is_active = true<br/>AND next_due_date <= TODAY
    DB-->>-J: Recurring transactions list
    
    loop For each recurring transaction
        J->>J: Prepare transaction data
        
        J->>+E: Encrypt amount
        E-->>-J: Encrypted buffer
        
        J->>+DB: BEGIN TRANSACTION
        
        J->>DB: INSERT fin_transactions
        Note over DB: Copy from recurring template,<br/>set date = TODAY
        DB-->>J: Created
        
        J->>DB: Calculate new account balance
        J->>DB: UPDATE fin_accounts SET current_balance
        DB-->>J: Updated
        
        J->>J: Calculate next_due_date
        Note over J: Based on frequency:<br/>daily +1d, weekly +7d,<br/>monthly +1m, yearly +1y
        
        alt next_due_date > end_date
            J->>DB: UPDATE fin_recurring SET is_active = false
            DB-->>J: Deactivated
        else
            J->>DB: UPDATE fin_recurring SET next_due_date
            DB-->>J: Updated
        end
        
        J->>DB: COMMIT
        DB-->>-J: Complete
        
        J->>+L: Log processed transaction
        L-->>-J: Logged
    end
    
    J->>+L: Log job summary
    Note over L: Total processed,<br/>errors if any
    L-->>-J: Logged
    
    J-->>-C: Job complete
```

---

## 8. Dashboard: Widget Data Aggregation

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant P as Dashboard Page
    participant SA as Server Actions (Parallel)
    participant DB as PostgreSQL
    participant C as Cache (unstable_cache)
    
    U->>+P: Navigate to /dashboard
    
    P->>P: Get user from session
    
    par Parallel Data Fetching
        P->>+SA: getTodaysTasks(userId)
        SA->>+C: Check cache
        alt Cache hit
            C-->>SA: Cached data
        else Cache miss
            C->>+DB: SELECT tasks WHERE due_date = TODAY
            DB-->>-C: Tasks
            C->>C: Store in cache (60s)
            C-->>SA: Fresh data
        end
        SA-->>-P: Today's tasks
    and
        P->>+SA: getFinancialSummary(userId)
        SA->>+DB: SELECT SUM grouped by type<br/>WHERE date >= MONTH_START
        DB-->>-SA: Income, Expense totals
        SA-->>-P: Financial summary
    and
        P->>+SA: getRecentNotes(userId)
        SA->>+DB: SELECT kb_pages<br/>ORDER BY updated_at DESC LIMIT 5
        DB-->>-SA: Recent pages
        SA-->>-P: Recent notes
    and
        P->>+SA: getUpcomingTasks(userId)
        SA->>+DB: SELECT tasks<br/>WHERE due_date BETWEEN TODAY AND +7days
        DB-->>-SA: Upcoming tasks
        SA-->>-P: Calendar preview data
    end
    
    P->>P: Compose widgets
    P->>P: Render dashboard
    P-->>-U: Dashboard displayed
```

---

## 9. Knowledge Base: Full-Text Search

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant M as Search Modal
    participant D as Debounce (300ms)
    participant SA as Server Action
    participant DB as PostgreSQL
    
    U->>+M: Press Ctrl+K
    M->>M: Open modal, focus input
    
    U->>M: Type search query
    M->>+D: Debounce input
    
    alt Query length < 2
        D-->>M: Skip search
        M-->>U: Show "Type to search..."
    end
    
    Note over D: 300ms passed
    
    D->>+SA: searchPages(query, userId)
    
    SA->>SA: Sanitize query
    SA->>SA: Build search vector
    
    SA->>+DB: SELECT id, title, ts_headline(content)<br/>FROM kb_pages<br/>WHERE to_tsvector(title || content)<br/>@@ plainto_tsquery(query)<br/>ORDER BY ts_rank DESC<br/>LIMIT 10
    
    DB-->>-SA: Search results with highlights
    
    SA-->>-D: Results array
    
    D-->>-M: Display results
    
    alt No results
        M-->>U: Show "No results found"
    else Has results
        M->>M: Render result list
        Note over M: Title, preview with<br/>highlighted matches
        M-->>U: Show results
    end
    
    U->>M: Click result (or Enter)
    M->>M: Close modal
    M->>M: Navigate to page
    M-->>-U: Page opened
```

---

## SUMMARY

| # | Sequence Diagram | Components Involved | Key Interactions |
|---|------------------|---------------------|------------------|
| 1 | Login Flow | Browser → Middleware → Auth → Security → DB | Rate limit, password verify, session create |
| 2 | Session Validation | Browser → Middleware → DB → Route | Token verify, expiry check |
| 3 | Create Task | UI → Store → Server Action → DB | Optimistic update, validation |
| 4 | Drag & Drop Status | DnD → UI → Store → Server Action → DB | Transaction, is_done handling |
| 5 | Block Editor Save | Editor → Debounce → Server Action → DB | Batch insert, auto-save |
| 6 | Create Transaction | Form → Encrypt → Server Action → DB | AES encryption, balance calc |
| 7 | Recurring Processing | CRON → Job → DB → Logger | Daily job, next_due calculation |
| 8 | Dashboard Widgets | Page → Parallel Server Actions → DB | Cache, parallel fetch |
| 9 | Full-Text Search | Modal → Debounce → Server Action → DB | PostgreSQL FTS, highlighting |

---

**Document Status**: COMPLETE
**Total Diagrams**: 9
**Coverage**: All critical user flows
