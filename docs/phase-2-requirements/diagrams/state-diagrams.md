# STATE TRANSITION DIAGRAMS
# Project: mrraihan Personal OS

> Menjelaskan perubahan status objek berdasarkan event tertentu.

---

## 1. Task State Diagram

```mermaid
stateDiagram-v2
    [*] --> Backlog: Create Task
    
    Backlog --> Todo: Start Planning
    Backlog --> Archived: Archive
    
    Todo --> InProgress: Start Work
    Todo --> Backlog: Deprioritize
    Todo --> Archived: Archive
    
    InProgress --> Review: Submit for Review
    InProgress --> Todo: Pause
    InProgress --> Done: Complete (skip review)
    InProgress --> Archived: Archive
    
    Review --> Done: Approve
    Review --> InProgress: Request Changes
    Review --> Archived: Archive
    
    Done --> Archived: Archive
    Done --> InProgress: Reopen
    
    Archived --> Backlog: Restore
    Archived --> [*]: Delete Permanently
    
    note right of Backlog
        Default state for new tasks
    end note
    
    note right of Done
        is_completed = true
        completed_at = timestamp
    end note
    
    note right of Archived
        Soft delete state
        deleted_at = timestamp
    end note
```

### Task State Descriptions

| State | Description | Visible in Kanban |
|-------|-------------|-------------------|
| **Backlog** | Ideas, not yet planned | Yes (optional) |
| **Todo** | Planned, ready to start | Yes |
| **In Progress** | Actively being worked on | Yes |
| **Review** | Awaiting review/approval | Yes |
| **Done** | Completed successfully | Yes |
| **Archived** | Soft deleted, hidden | No |

### Task State Transitions

| From | To | Trigger | Validation |
|------|-----|---------|------------|
| * | Backlog | Create new task | - |
| Backlog | Todo | Drag to Todo / Click "Plan" | - |
| Todo | In Progress | Drag / Click "Start" | - |
| In Progress | Review | Drag / Click "Submit" | - |
| In Progress | Done | Drag / Click "Complete" | - |
| Review | Done | Drag / Click "Approve" | - |
| Review | In Progress | Click "Request Changes" | - |
| Done | In Progress | Click "Reopen" | - |
| * | Archived | Click "Archive" | Confirmation |
| Archived | Backlog | Click "Restore" | - |

---

## 2. Transaction State Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending: Create Transaction
    
    Pending --> Completed: Confirm
    Pending --> Cancelled: Cancel
    
    Completed --> [*]: Finalized
    Cancelled --> [*]: Discarded
    
    note right of Pending
        Draft state before confirmation
        (Optional - for future feature)
    end note
    
    note right of Completed
        Normal state for transactions
        Affects account balance
    end note
    
    note right of Cancelled
        Soft delete state
        Does not affect balance
    end note
```

### Transaction State Descriptions

| State | Description | Affects Balance |
|-------|-------------|-----------------|
| **Pending** | Draft, not yet confirmed | No |
| **Completed** | Finalized transaction | Yes |
| **Cancelled** | Voided/deleted | No |

> **Note**: In v1, transactions go directly to "Completed" state. Pending state is for future enhancement (e.g., scheduled transactions).

---

## 3. User Session State Diagram

```mermaid
stateDiagram-v2
    [*] --> Anonymous: Visit Site
    
    Anonymous --> Authenticating: Submit Login
    
    Authenticating --> Failed: Invalid Credentials
    Authenticating --> Locked: Too Many Attempts
    Authenticating --> Authenticated: Success
    
    Failed --> Anonymous: Reset Form
    Locked --> Anonymous: Wait 15 minutes
    
    Authenticated --> Active: Session Created
    
    Active --> Active: User Activity
    Active --> Expired: Inactivity Timeout
    Active --> LoggedOut: Manual Logout
    
    Expired --> Anonymous: Redirect to Login
    LoggedOut --> Anonymous: Redirect to Login
    
    note right of Active
        Session valid
        User can access protected routes
    end note
    
    note right of Locked
        Account locked for 15 minutes
        After 5 failed attempts
    end note
```

### Session State Descriptions

| State | Description | Can Access Protected? |
|-------|-------------|----------------------|
| **Anonymous** | No session, guest | No |
| **Authenticating** | Login in progress | No |
| **Failed** | Invalid credentials | No |
| **Locked** | Account temporarily locked | No |
| **Authenticated** | Login successful | Transitional |
| **Active** | Valid session | Yes |
| **Expired** | Session timeout | No |
| **Logged Out** | Manual logout | No |

---

## 4. Page State Diagram (Knowledge Base)

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Page
    
    Draft --> Saved: Auto-save
    
    Saved --> Editing: User Modifies
    Editing --> Saved: Auto-save
    
    Saved --> Favorited: Mark Favorite
    Favorited --> Saved: Unmark Favorite
    
    Saved --> Archived: Archive
    Favorited --> Archived: Archive
    
    Archived --> Saved: Restore
    Archived --> [*]: Permanent Delete
    
    note right of Draft
        Initial state, unsaved
    end note
    
    note right of Saved
        Persisted to database
        Last saved timestamp shown
    end note
    
    note right of Favorited
        is_favorite = true
        Pinned in sidebar
    end note
```

### Page State Descriptions

| State | Description | Visible in Sidebar |
|-------|-------------|-------------------|
| **Draft** | New, unsaved | No |
| **Saved** | Persisted, normal | Yes |
| **Favorited** | Pinned for quick access | Yes (top section) |
| **Archived** | Soft deleted | No (Trash only) |

---

## 5. Budget State Diagram

```mermaid
stateDiagram-v2
    [*] --> Active: Create Budget
    
    Active --> UnderBudget: Usage < 80%
    Active --> Warning: Usage 80-100%
    Active --> OverBudget: Usage > 100%
    
    UnderBudget --> Warning: Spending increases
    Warning --> OverBudget: Spending increases
    OverBudget --> Warning: Expense deleted
    Warning --> UnderBudget: Expense deleted
    
    Active --> Inactive: Deactivate
    UnderBudget --> Inactive: Deactivate
    Warning --> Inactive: Deactivate
    OverBudget --> Inactive: Deactivate
    
    Inactive --> Active: Reactivate
    Inactive --> [*]: Delete
    
    note right of Warning
        Visual indicator: Yellow/Orange
        Alert shown to user
    end note
    
    note right of OverBudget
        Visual indicator: Red
        Strong alert shown
    end note
```

### Budget State Descriptions

| State | Usage | Visual Indicator |
|-------|-------|------------------|
| **Under Budget** | < 80% | Green |
| **Warning** | 80-100% | Yellow/Orange |
| **Over Budget** | > 100% | Red |
| **Inactive** | N/A | Grayed out |

---

## 6. Recurring Transaction State Diagram

```mermaid
stateDiagram-v2
    [*] --> Active: Create Recurring
    
    Active --> Pending: Due Date Reached
    Pending --> Processed: System Job Runs
    Processed --> Active: Next Due Set
    
    Active --> Paused: User Pauses
    Paused --> Active: User Resumes
    
    Active --> Expired: Past End Date
    Paused --> Expired: Past End Date
    
    Expired --> [*]: Cleanup
    Active --> [*]: User Deletes
    Paused --> [*]: User Deletes
    
    note right of Pending
        Waiting for system job
        to create transaction
    end note
    
    note right of Processed
        Transaction created
        Next due date calculated
    end note
```

### Recurring State Descriptions

| State | Description | System Action |
|-------|-------------|---------------|
| **Active** | Running normally | Checked daily |
| **Pending** | Due date reached | Awaiting processing |
| **Processed** | Just executed | Reset to Active |
| **Paused** | Temporarily stopped | Skipped by job |
| **Expired** | Past end date | is_active = false |
