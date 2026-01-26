# ENTITY RELATIONSHIP DIAGRAM (ERD)
# Project: mrraihan Personal OS

> Menjelaskan struktur data, entitas, atribut, dan relasi antar entitas.

---

## Complete ERD

```mermaid
erDiagram
    %% ========== CORE ==========
    users {
        uuid id PK
        varchar email UK
        text password_hash
        varchar name
        text avatar_url
        int failed_login_attempts
        timestamptz locked_until
        timestamptz created_at
        timestamptz updated_at
    }
    
    sessions {
        uuid id PK
        uuid user_id FK
        text token_hash
        timestamptz expires_at
        inet ip_address
        text user_agent
        timestamptz created_at
    }
    
    audit_logs {
        uuid id PK
        uuid user_id FK
        varchar action
        varchar resource_type
        uuid resource_id
        inet ip_address
        jsonb metadata
        timestamptz created_at
    }
    
    %% ========== PROJECT MANAGEMENT ==========
    projects {
        uuid id PK
        uuid user_id FK
        varchar name
        text description
        varchar color
        varchar icon
        int sort_order
        boolean is_archived
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    
    task_statuses {
        uuid id PK
        uuid project_id FK
        varchar name
        varchar color
        int sort_order
        boolean is_done
        timestamptz created_at
    }
    
    task_labels {
        uuid id PK
        uuid project_id FK
        varchar name
        varchar color
        timestamptz created_at
    }
    
    tasks {
        uuid id PK
        uuid project_id FK
        uuid status_id FK
        uuid parent_task_id FK
        varchar title
        text description
        smallint priority
        date due_date
        time due_time
        int estimated_minutes
        int actual_minutes
        int sort_order
        boolean is_completed
        timestamptz completed_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    
    task_label_assignments {
        uuid task_id PK_FK
        uuid label_id PK_FK
        timestamptz created_at
    }
    
    task_comments {
        uuid id PK
        uuid task_id FK
        uuid user_id FK
        text content
        timestamptz created_at
        timestamptz updated_at
    }
    
    %% ========== KNOWLEDGE BASE ==========
    kb_pages {
        uuid id PK
        uuid user_id FK
        uuid parent_page_id FK
        varchar title
        varchar icon
        text cover_image_url
        int sort_order
        boolean is_favorite
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    
    kb_blocks {
        uuid id PK
        uuid page_id FK
        uuid parent_block_id FK
        varchar type
        jsonb content
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    
    kb_page_tags {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar color
        timestamptz created_at
    }
    
    kb_page_tag_assignments {
        uuid page_id PK_FK
        uuid tag_id PK_FK
    }
    
    %% ========== FINANCE ==========
    fin_accounts {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar type
        varchar icon
        varchar color
        bigint initial_balance
        bigint current_balance
        boolean is_archived
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    
    fin_categories {
        uuid id PK
        uuid user_id FK
        uuid parent_category_id FK
        varchar name
        varchar type
        varchar icon
        varchar color
        int sort_order
        timestamptz created_at
    }
    
    fin_transactions {
        uuid id PK
        uuid user_id FK
        uuid account_id FK
        uuid category_id FK
        varchar type
        bytea amount
        bigint amount_display
        date date
        varchar description
        uuid transfer_to_account_id FK
        uuid recurring_id FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    
    fin_budgets {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        bigint amount
        varchar period
        date start_date
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    fin_recurring {
        uuid id PK
        uuid user_id FK
        uuid account_id FK
        uuid category_id FK
        varchar type
        bigint amount
        varchar description
        varchar frequency
        date next_due_date
        date end_date
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    %% ========== DASHBOARD ==========
    dashboard_widgets {
        uuid id PK
        uuid user_id FK
        varchar widget_type
        int position_x
        int position_y
        int width
        int height
        jsonb config
        timestamptz created_at
        timestamptz updated_at
    }
    
    %% ========== RELATIONSHIPS ==========
    users ||--o{ sessions : "has"
    users ||--o{ audit_logs : "generates"
    users ||--o{ projects : "owns"
    users ||--o{ kb_pages : "owns"
    users ||--o{ kb_page_tags : "creates"
    users ||--o{ fin_accounts : "owns"
    users ||--o{ fin_categories : "defines"
    users ||--o{ fin_transactions : "records"
    users ||--o{ fin_budgets : "sets"
    users ||--o{ fin_recurring : "defines"
    users ||--o{ dashboard_widgets : "configures"
    users ||--o{ task_comments : "writes"
    
    projects ||--o{ task_statuses : "defines"
    projects ||--o{ task_labels : "has"
    projects ||--o{ tasks : "contains"
    
    task_statuses ||--o{ tasks : "categorizes"
    tasks ||--o{ tasks : "has subtasks"
    tasks ||--o{ task_label_assignments : "tagged"
    task_labels ||--o{ task_label_assignments : "applied"
    tasks ||--o{ task_comments : "has"
    
    kb_pages ||--o{ kb_pages : "has children"
    kb_pages ||--o{ kb_blocks : "contains"
    kb_blocks ||--o{ kb_blocks : "nested"
    kb_pages ||--o{ kb_page_tag_assignments : "tagged"
    kb_page_tags ||--o{ kb_page_tag_assignments : "applied"
    
    fin_accounts ||--o{ fin_transactions : "records"
    fin_categories ||--o{ fin_transactions : "categorizes"
    fin_categories ||--o{ fin_categories : "has subcategories"
    fin_categories ||--o{ fin_budgets : "budgeted"
    fin_accounts ||--o{ fin_recurring : "scheduled"
    fin_categories ||--o{ fin_recurring : "categorized"
    fin_recurring ||--o{ fin_transactions : "generates"
    fin_accounts ||--o{ fin_transactions : "transfer_to"
```

---

## Relationship Summary Table

| Parent Entity | Child Entity | Relationship | On Delete |
|---------------|--------------|--------------|-----------|
| users | sessions | 1:N | CASCADE |
| users | audit_logs | 1:N | SET NULL |
| users | projects | 1:N | CASCADE |
| users | kb_pages | 1:N | CASCADE |
| users | fin_accounts | 1:N | CASCADE |
| projects | task_statuses | 1:N | CASCADE |
| projects | task_labels | 1:N | CASCADE |
| projects | tasks | 1:N | CASCADE |
| task_statuses | tasks | 1:N | RESTRICT |
| tasks | tasks (subtasks) | 1:N (self) | CASCADE |
| tasks | task_label_assignments | 1:N | CASCADE |
| task_labels | task_label_assignments | 1:N | CASCADE |
| kb_pages | kb_pages (children) | 1:N (self) | SET NULL |
| kb_pages | kb_blocks | 1:N | CASCADE |
| kb_blocks | kb_blocks (nested) | 1:N (self) | CASCADE |
| fin_accounts | fin_transactions | 1:N | RESTRICT |
| fin_categories | fin_transactions | 1:N | RESTRICT |
| fin_categories | fin_budgets | 1:N | CASCADE |
| fin_recurring | fin_transactions | 1:N | SET NULL |

---

## Index Strategy

| Table | Index Name | Columns | Type |
|-------|------------|---------|------|
| users | idx_users_email | email | UNIQUE |
| sessions | idx_sessions_user | user_id | B-tree |
| sessions | idx_sessions_expires | expires_at | B-tree |
| audit_logs | idx_audit_user | user_id | B-tree |
| audit_logs | idx_audit_created | created_at DESC | B-tree |
| tasks | idx_tasks_project | project_id | B-tree |
| tasks | idx_tasks_status | status_id | B-tree |
| tasks | idx_tasks_due | due_date | B-tree |
| kb_pages | idx_pages_user | user_id | B-tree |
| kb_pages | idx_pages_title | title | GIN (full-text) |
| fin_transactions | idx_trans_user_date | (user_id, date) | B-tree |
| fin_transactions | idx_trans_account | account_id | B-tree |
| fin_transactions | idx_trans_category | category_id | B-tree |
