# USE CASE DIAGRAM
# Project: mrraihan Personal OS

> Menunjukkan aktor dan interaksi mereka dengan fitur sistem.

---

## Complete Use Case Diagram

```mermaid
graph TB
    subgraph Actors
        User((👤 User))
        System((⚙️ System))
        GCal((📅 Google<br/>Calendar))
    end
    
    subgraph AuthModule["🔐 Authentication"]
        UC001[UC-001: Login]
        UC002[UC-002: Logout]
        UC003[UC-003: View Audit Log]
    end
    
    subgraph DashModule["📊 Dashboard"]
        UC010[UC-010: View Dashboard]
        UC011[UC-011: View Tasks Widget]
        UC012[UC-012: View Finance Widget]
        UC013[UC-013: View Notes Widget]
        UC014[UC-014: View Calendar Widget]
        UC015[UC-015: Customize Layout]
    end
    
    subgraph ProjModule["📋 Project Management"]
        UC020[UC-020: Manage Projects]
        UC021[UC-021: Manage Tasks]
        UC022[UC-022: Manage Subtasks]
        UC023[UC-023: View Kanban]
        UC024[UC-024: View List]
        UC025[UC-025: View Gantt]
        UC026[UC-026: View Calendar]
        UC027[UC-027: Manage Labels]
        UC028[UC-028: Set Priority]
        UC029[UC-029: Set Due Date]
        UC030[UC-030: Change Status]
        UC031[UC-031: Sync Calendar]
        UC032[UC-032: Track Time]
        UC033[UC-033: Add Comment]
    end
    
    subgraph KBModule["📝 Knowledge Base"]
        UC040[UC-040: Manage Pages]
        UC041[UC-041: Edit Content]
        UC042[UC-042: Nest Pages]
        UC043[UC-043: Manage Tags]
        UC044[UC-044: Search]
        UC045[UC-045: Keyboard Shortcuts]
        UC046[UC-046: Upload Image]
    end
    
    subgraph FinModule["💰 Finance"]
        UC050[UC-050: Manage Accounts]
        UC051[UC-051: Manage Categories]
        UC052[UC-052: Manage Transactions]
        UC053[UC-053: View Summary]
        UC054[UC-054: Manage Budgets]
        UC055[UC-055: Manage Recurring]
        UC056[UC-056: View Reports]
        UC057[UC-057: View Charts]
        UC058[UC-058: Transfer Funds]
        UC059[UC-059: Filter Data]
        UC060[UC-060: Process Recurring]
    end
    
    %% User connections
    User --> UC001
    User --> UC002
    User --> UC003
    User --> UC010
    User --> UC020
    User --> UC021
    User --> UC023
    User --> UC024
    User --> UC040
    User --> UC041
    User --> UC044
    User --> UC050
    User --> UC051
    User --> UC052
    User --> UC054
    
    %% System connections
    System --> UC060
    
    %% External connections
    UC031 <--> GCal
    
    %% Include relationships
    UC010 -.->|includes| UC011
    UC010 -.->|includes| UC012
    UC010 -.->|includes| UC013
    UC010 -.->|includes| UC014
    
    UC021 -.->|extends| UC022
    UC021 -.->|extends| UC027
    UC021 -.->|extends| UC028
    UC021 -.->|extends| UC029
    UC021 -.->|extends| UC030
    UC021 -.->|extends| UC033
    
    UC040 -.->|extends| UC042
    UC040 -.->|extends| UC043
    UC041 -.->|extends| UC046
    
    UC052 -.->|extends| UC058
```

---

## Use Case by Priority

### P0 - Critical (Must Have)

| Module | Use Case |
|--------|----------|
| Auth | Login, Logout |
| Dashboard | View Dashboard |
| Projects | CRUD Projects, CRUD Tasks, Kanban View, List View |
| Knowledge | CRUD Pages, Block Editor, Search |
| Finance | CRUD Accounts, CRUD Categories, CRUD Transactions |

### P1 - Important (Should Have)

| Module | Use Case |
|--------|----------|
| Dashboard | Tasks Widget, Finance Widget, Notes Widget |
| Projects | Subtasks, Labels, Priority, Gantt, Calendar View |
| Knowledge | Nested Pages, Tags, Keyboard Shortcuts |
| Finance | Budgets, Recurring, Reports, Charts |

### P2 - Nice to Have (Could Have)

| Module | Use Case |
|--------|----------|
| Auth | View Audit Log |
| Dashboard | Customize Layout, Calendar Widget |
| Projects | Google Calendar Sync, Time Tracking, Comments |
| Knowledge | Image Upload |
| Finance | - |

---

## Actor Responsibilities

| Actor | Responsibilities |
|-------|------------------|
| **User** | Primary actor for all manual operations. Initiates login, creates data, views reports. |
| **System** | Automated actor for background jobs: recurring transaction processing, scheduled tasks. |
| **Google Calendar** | External actor for bi-directional event synchronization. |
