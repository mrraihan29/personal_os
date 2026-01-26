# CONTEXT DIAGRAM
# Project: mrraihan Personal OS

> Menunjukkan sistem sebagai satu kotak besar dan interaksi dengan entitas eksternal.

---

## Diagram

```mermaid
flowchart TB
    subgraph External["External Entities"]
        User([👤 User<br/>mrraihan])
        GCal([📅 Google Calendar API])
        R2([☁️ Cloudflare R2])
    end
    
    subgraph System["mrraihan Personal OS"]
        App[["🖥️ Personal OS<br/>Application"]]
    end
    
    subgraph Infrastructure["Infrastructure"]
        PG[(🐘 PostgreSQL<br/>Database)]
        VPS[🖧 VPS Hostinger<br/>Coolify/Docker]
    end
    
    User -->|"Login/Logout<br/>CRUD Operations<br/>View Data"| App
    App -->|"Dashboard<br/>Tasks<br/>Notes<br/>Finance"| User
    
    App <-->|"Event Sync<br/>OAuth 2.0"| GCal
    App <-->|"File Upload/Download<br/>S3 Protocol"| R2
    
    App <-->|"Data Read/Write<br/>TCP/IP"| PG
    VPS -.->|"Hosts"| App
    VPS -.->|"Hosts"| PG
```

---

## Data Flows Description

| Source | Destination | Data Description |
|--------|-------------|------------------|
| User | System | Login credentials, Task data, Page content, Transactions |
| System | User | Dashboard view, Task lists, Page content, Financial reports |
| System | Google Calendar | Events to sync |
| Google Calendar | System | Calendar events |
| System | Cloudflare R2 | File uploads (images) |
| Cloudflare R2 | System | File downloads |
| System | PostgreSQL | All persistent data |
| PostgreSQL | System | Query results |

---

## External Entities Detail

| Entity | Type | Interface | Authentication |
|--------|------|-----------|----------------|
| **User** | Human | Web Browser (HTTPS) | Email/Password |
| **Google Calendar** | External API | REST API | OAuth 2.0 |
| **Cloudflare R2** | Cloud Storage | S3-compatible API | API Key |
| **PostgreSQL** | Database | TCP/IP (Port 5432) | Username/Password |

---

## System Boundary

**Included:**
- Next.js Application (Frontend + Backend)
- All 5 modules (Auth, Dashboard, Projects, Knowledge, Finance)

**Excluded:**
- External authentication providers (selain email/password)
- Third-party integrations (selain Google Calendar)
- Native mobile applications
