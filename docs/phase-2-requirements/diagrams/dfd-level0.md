# DATA FLOW DIAGRAM (DFD) - LEVEL 0
# Project: mrraihan Personal OS

> Menggambarkan aliran data antar proses utama, data stores, dan entitas eksternal.

---

## Level 0 DFD

```mermaid
flowchart TB
    subgraph External["External Entities"]
        User([👤 User])
        GCal([📅 Google Calendar])
    end
    
    subgraph Processes["Main Processes"]
        P1[["1.0<br/>Authentication"]]
        P2[["2.0<br/>Dashboard<br/>Management"]]
        P3[["3.0<br/>Project<br/>Management"]]
        P4[["4.0<br/>Knowledge<br/>Base"]]
        P5[["5.0<br/>Finance<br/>Management"]]
    end
    
    subgraph DataStores["Data Stores"]
        D1[(D1: Users &<br/>Sessions)]
        D2[(D2: Projects &<br/>Tasks)]
        D3[(D3: Pages &<br/>Blocks)]
        D4[(D4: Accounts &<br/>Transactions)]
        D5[(D5: Audit Logs)]
    end
    
    %% User flows
    User -->|"Credentials"| P1
    P1 -->|"Auth Result"| User
    
    User -->|"View Request"| P2
    P2 -->|"Dashboard Data"| User
    
    User -->|"Task CRUD"| P3
    P3 -->|"Task Data"| User
    
    User -->|"Page CRUD"| P4
    P4 -->|"Page Content"| User
    
    User -->|"Transaction CRUD"| P5
    P5 -->|"Financial Data"| User
    
    %% Process to Data Store
    P1 <-->|"User Data"| D1
    P1 -->|"Log Entry"| D5
    
    P2 -->|"Read"| D2
    P2 -->|"Read"| D3
    P2 -->|"Read"| D4
    
    P3 <-->|"Task Data"| D2
    P3 -->|"Log Entry"| D5
    
    P4 <-->|"Page Data"| D3
    P4 -->|"Log Entry"| D5
    
    P5 <-->|"Financial Data"| D4
    P5 -->|"Log Entry"| D5
    
    %% External integration
    P3 <-->|"Calendar Events"| GCal
```

---

## Process Descriptions

### 1.0 Authentication
Mengelola login, logout, dan session management.

| Input | Process | Output |
|-------|---------|--------|
| Email, Password | Validate credentials | Session token |
| Session token | Verify session | Auth status |
| Logout request | Invalidate session | Redirect |

### 2.0 Dashboard Management
Mengumpulkan dan menampilkan data agregat dari semua modul.

| Input | Process | Output |
|-------|---------|--------|
| User request | Fetch today's tasks | Task summary |
| User request | Aggregate financials | Financial summary |
| User request | Fetch recent notes | Notes list |

### 3.0 Project Management
Mengelola projects, tasks, dan workflows.

| Input | Process | Output |
|-------|---------|--------|
| Project data | Create/Update project | Project record |
| Task data | Create/Update task | Task record |
| Status change | Update task status | Updated task |
| Drag event | Reorder tasks | Updated order |

### 4.0 Knowledge Base
Mengelola pages dan block content.

| Input | Process | Output |
|-------|---------|--------|
| Page data | Create/Update page | Page record |
| Block changes | Save blocks | Block records |
| Search query | Full-text search | Search results |

### 5.0 Finance Management
Mengelola accounts, transactions, dan budgets.

| Input | Process | Output |
|-------|---------|--------|
| Account data | Create/Update account | Account record |
| Transaction | Record transaction | Transaction + Balance update |
| Report request | Aggregate data | Financial report |

---

## Data Store Descriptions

| ID | Name | Contents |
|----|------|----------|
| D1 | Users & Sessions | User accounts, active sessions |
| D2 | Projects & Tasks | Projects, task_statuses, tasks, labels |
| D3 | Pages & Blocks | kb_pages, kb_blocks, tags |
| D4 | Accounts & Transactions | fin_accounts, fin_transactions, budgets, recurring |
| D5 | Audit Logs | All system activity logs |

---

## Data Flow Summary

| Flow ID | From | To | Data |
|---------|------|-----|------|
| DF-01 | User | P1 | Credentials |
| DF-02 | P1 | D1 | Session data |
| DF-03 | P1 | D5 | Login/Logout event |
| DF-04 | User | P3 | Task operations |
| DF-05 | P3 | D2 | Task records |
| DF-06 | P3 | GCal | Calendar sync |
| DF-07 | User | P4 | Page operations |
| DF-08 | P4 | D3 | Page/Block records |
| DF-09 | User | P5 | Financial operations |
| DF-10 | P5 | D4 | Transaction records |
| DF-11 | P2 | D2,D3,D4 | Aggregate queries |
