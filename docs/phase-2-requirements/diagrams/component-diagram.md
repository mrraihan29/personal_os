# COMPONENT DIAGRAM
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

> Menggambarkan arsitektur sistem, modul-modul, dan ketergantungan antar komponen.

---

## 1. HIGH-LEVEL SYSTEM ARCHITECTURE

```mermaid
C4Context
    title System Context Diagram - mrraihan Personal OS

    Person(user, "User", "mrraihan - Solo power user")
    
    System(pos, "Personal OS", "All-in-one productivity system")
    
    System_Ext(gcal, "Google Calendar", "Event synchronization")
    System_Ext(r2, "Cloudflare R2", "File storage")
    
    Rel(user, pos, "Uses", "HTTPS")
    Rel(pos, gcal, "Syncs events", "REST API")
    Rel(pos, r2, "Stores files", "S3 API")
```

---

## 2. CONTAINER DIAGRAM

```mermaid
C4Container
    title Container Diagram - mrraihan Personal OS

    Person(user, "User", "Browser/Mobile")
    
    Container_Boundary(app, "Personal OS Application") {
        Container(web, "Next.js Application", "React, TypeScript", "Server-side rendered web application")
        Container(api, "API Layer", "Server Actions + API Routes", "Business logic and data access")
        ContainerDb(db, "PostgreSQL", "Database", "Persistent data storage")
        Container(cache, "Cache Layer", "unstable_cache", "In-memory caching")
    }
    
    System_Ext(gcal, "Google Calendar API", "OAuth 2.0")
    System_Ext(r2, "Cloudflare R2", "S3-compatible")
    
    Rel(user, web, "Requests", "HTTPS")
    Rel(web, api, "Calls", "Server Actions")
    Rel(api, db, "Queries", "TCP/5432")
    Rel(api, cache, "Reads/Writes", "Memory")
    Rel(api, gcal, "Syncs", "REST")
    Rel(api, r2, "Uploads", "S3 API")
```

---

## 3. COMPONENT DIAGRAM - DETAILED

```mermaid
flowchart TB
    subgraph Client["🖥️ Client Layer (Browser)"]
        subgraph Pages["Pages (App Router)"]
            LP["/login"]
            DP["/dashboard"]
            PP["/projects/[id]"]
            KP["/knowledge/[pageId]"]
            FP["/finance"]
        end
        
        subgraph Components["UI Components"]
            SC["shadcn/ui"]
            CC["Custom Components"]
            FM["Framer Motion"]
        end
        
        subgraph State["Client State"]
            ZS["Zustand Stores"]
            RQ["React Query Cache"]
        end
    end
    
    subgraph Server["⚡ Server Layer (Next.js)"]
        subgraph Middleware["Middleware"]
            AM["Auth Middleware"]
            RL["Rate Limiter"]
            SH["Security Headers"]
        end
        
        subgraph Modules["Feature Modules"]
            subgraph AuthMod["modules/auth"]
                AL["Login Action"]
                AO["Logout Action"]
                AS["Session Service"]
            end
            
            subgraph DashMod["modules/dashboard"]
                DW["Widget Aggregator"]
                DC["Dashboard Cache"]
            end
            
            subgraph ProjMod["modules/projects"]
                PC["Project CRUD"]
                TC["Task CRUD"]
                KA["Kanban Actions"]
            end
            
            subgraph KBMod["modules/knowledge"]
                PA["Page CRUD"]
                BA["Block Actions"]
                SE["Search Engine"]
            end
            
            subgraph FinMod["modules/finance"]
                AC["Account CRUD"]
                TR["Transaction CRUD"]
                BU["Budget Calculator"]
                RE["Recurring Processor"]
            end
        end
        
        subgraph Shared["lib/ (Shared Services)"]
            subgraph Security["lib/security"]
                PH["Password Hasher (Argon2)"]
                EN["Encryptor (AES-256)"]
                AU["Audit Logger"]
            end
            
            subgraph DB["lib/db"]
                DR["Drizzle Client"]
                SC2["Schema Definitions"]
                MI["Migrations"]
            end
            
            subgraph Validation["lib/validation"]
                ZO["Zod Schemas"]
            end
        end
    end
    
    subgraph External["🌐 External Services"]
        PG[(PostgreSQL)]
        GC["Google Calendar API"]
        R2["Cloudflare R2"]
    end
    
    %% Client to Server connections
    Pages --> Middleware
    Components --> Pages
    State --> Components
    
    %% Middleware to Modules
    AM --> AuthMod
    Middleware --> Modules
    
    %% Modules to Shared
    AuthMod --> Security
    AuthMod --> DB
    ProjMod --> DB
    ProjMod --> Validation
    KBMod --> DB
    KBMod --> Validation
    FinMod --> DB
    FinMod --> Security
    FinMod --> Validation
    DashMod --> DB
    
    %% Shared to External
    DB --> PG
    ProjMod -.-> GC
    KBMod -.-> R2
```

---

## 4. MODULE DEPENDENCY GRAPH

```mermaid
flowchart LR
    subgraph Core["Core (No Dependencies)"]
        types["types/"]
        config["config/"]
    end
    
    subgraph Lib["Library Layer"]
        db["lib/db"]
        security["lib/security"]
        validation["lib/validation"]
        utils["lib/utils"]
    end
    
    subgraph Modules["Feature Modules"]
        auth["modules/auth"]
        dashboard["modules/dashboard"]
        projects["modules/projects"]
        knowledge["modules/knowledge"]
        finance["modules/finance"]
    end
    
    subgraph UI["UI Layer"]
        components["components/"]
        hooks["hooks/"]
        stores["stores/"]
    end
    
    subgraph App["Application Layer"]
        pages["app/"]
        middleware["middleware.ts"]
    end
    
    %% Core dependencies
    types --> Lib
    config --> Lib
    
    %% Lib dependencies
    db --> security
    validation --> types
    
    %% Module dependencies
    auth --> db
    auth --> security
    auth --> validation
    
    dashboard --> auth
    dashboard --> projects
    dashboard --> knowledge
    dashboard --> finance
    
    projects --> db
    projects --> validation
    
    knowledge --> db
    knowledge --> validation
    
    finance --> db
    finance --> security
    finance --> validation
    
    %% UI dependencies
    components --> types
    hooks --> stores
    stores --> types
    
    %% App dependencies
    pages --> Modules
    pages --> UI
    middleware --> auth
```

---

## 5. DATA FLOW ARCHITECTURE

```mermaid
flowchart TB
    subgraph Input["📥 Input Layer"]
        Browser["Browser Request"]
        Cron["CRON Job"]
    end
    
    subgraph Processing["⚙️ Processing Layer"]
        subgraph Validation["Validation"]
            ZodSchema["Zod Schema Validation"]
            AuthCheck["Authentication Check"]
            RateLimit["Rate Limiting"]
        end
        
        subgraph BusinessLogic["Business Logic"]
            ServerActions["Server Actions"]
            Services["Service Layer"]
        end
        
        subgraph Security["Security"]
            Encryption["AES-256-GCM Encryption"]
            Hashing["Argon2 Password Hashing"]
            AuditLog["Audit Logging"]
        end
    end
    
    subgraph Persistence["💾 Persistence Layer"]
        Drizzle["Drizzle ORM"]
        Cache["unstable_cache"]
        PostgreSQL[(PostgreSQL)]
    end
    
    subgraph Output["📤 Output Layer"]
        Response["HTTP Response"]
        Revalidation["Path Revalidation"]
        Cookies["Set-Cookie"]
    end
    
    Browser --> RateLimit
    Cron --> ServerActions
    
    RateLimit --> AuthCheck
    AuthCheck --> ZodSchema
    ZodSchema --> ServerActions
    
    ServerActions --> Services
    Services --> Security
    Services --> Drizzle
    
    Drizzle --> PostgreSQL
    Drizzle --> Cache
    
    Services --> Response
    Services --> Revalidation
    Services --> Cookies
    
    Response --> Browser
```

---

## 6. SECURITY ARCHITECTURE FLOW

```mermaid
flowchart TB
    subgraph Perimeter["🛡️ Perimeter Security"]
        CDN["Cloudflare CDN"]
        WAF["Web Application Firewall"]
        DDoS["DDoS Protection"]
    end
    
    subgraph Transport["🔒 Transport Security"]
        TLS["TLS 1.3"]
        HSTS["HSTS Headers"]
    end
    
    subgraph Application["🔐 Application Security"]
        subgraph Headers["Security Headers"]
            CSP["Content-Security-Policy"]
            XFO["X-Frame-Options"]
            XCT["X-Content-Type-Options"]
        end
        
        subgraph Auth["Authentication"]
            Session["Session Management"]
            Cookie["HTTP-Only Cookies"]
            Argon["Argon2id Hashing"]
        end
        
        subgraph RateLimiting["Rate Limiting"]
            IP["Per-IP Limiting"]
            User["Per-User Limiting"]
            Login["Login Attempt Limiting"]
        end
    end
    
    subgraph Data["🗄️ Data Security"]
        Encryption["AES-256-GCM (Financial)"]
        Sanitization["Input Sanitization"]
        Parameterized["Parameterized Queries"]
        Audit["Audit Logging"]
    end
    
    CDN --> WAF --> DDoS --> TLS
    TLS --> HSTS --> Headers
    Headers --> Auth
    Auth --> RateLimiting
    RateLimiting --> Data
```

---

## 7. DEPLOYMENT ARCHITECTURE

```mermaid
flowchart TB
    subgraph Internet["🌐 Internet"]
        Users["Users"]
        CF["Cloudflare"]
    end
    
    subgraph VPS["🖧 VPS Hostinger"]
        subgraph Coolify["Coolify (Docker Orchestration)"]
            subgraph AppContainer["App Container"]
                NextJS["Next.js App<br/>Node.js 20"]
            end
            
            subgraph DBContainer["Database Container"]
                PG[(PostgreSQL 16)]
                PGBackup["Daily Backup Job"]
            end
            
            subgraph Volumes["Persistent Volumes"]
                PGData[("pg_data")]
                Uploads[("uploads")]
            end
        end
    end
    
    subgraph External["☁️ External Services"]
        R2["Cloudflare R2<br/>(File Storage)"]
        GCal["Google Calendar API"]
    end
    
    Users --> CF
    CF --> NextJS
    NextJS --> PG
    NextJS --> R2
    NextJS --> GCal
    PG --> PGData
    PGBackup --> PGData
```

---

## 8. COMPONENT INTERFACE SPECIFICATIONS

### 8.1 Module Interfaces

| Module | Exports | Consumes |
|--------|---------|----------|
| **lib/db** | `db`, `schema`, `eq`, `and`, `or` | `drizzle-orm`, `pg` |
| **lib/security** | `hashPassword`, `verifyPassword`, `encrypt`, `decrypt`, `logAudit` | `argon2`, `crypto` |
| **lib/validation** | `*Schema` (Zod schemas) | `zod` |
| **modules/auth** | `login`, `logout`, `getSession`, `requireAuth` | `lib/db`, `lib/security` |
| **modules/projects** | `createProject`, `updateProject`, `createTask`, `updateTaskStatus` | `lib/db`, `lib/validation` |
| **modules/knowledge** | `createPage`, `updateBlocks`, `searchPages` | `lib/db`, `lib/validation` |
| **modules/finance** | `createTransaction`, `getBalance`, `processRecurring` | `lib/db`, `lib/security`, `lib/validation` |

### 8.2 API Contracts

| Endpoint Type | Input | Output | Error Format |
|---------------|-------|--------|--------------|
| Server Action | Zod-validated object | `{ success: true, data: T }` | `{ success: false, error: string, code: string }` |
| API Route | Request body (JSON) | Response JSON | `{ error: string, code: string, status: number }` |

---

## 9. TECHNOLOGY STACK MAPPING

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend Framework** | Next.js 15 | SSR, RSC, App Router |
| **UI Library** | React 19 | Component rendering |
| **Styling** | Tailwind CSS v4 | Utility-first CSS |
| **UI Components** | shadcn/ui | Pre-built accessible components |
| **Animation** | Framer Motion | Smooth animations |
| **State Management** | Zustand | Client-side state |
| **Form Handling** | React Hook Form | Form state management |
| **Validation** | Zod | Runtime type validation |
| **ORM** | Drizzle ORM | Type-safe database queries |
| **Database** | PostgreSQL 16 | Relational data storage |
| **Authentication** | Auth.js (Custom) | Session management |
| **Editor** | Novel.js | Block-based editor |
| **Drag & Drop** | dnd-kit | Kanban interactions |
| **Charts** | Recharts | Financial visualizations |
| **Icons** | Lucide React | Icon library |

---

**Document Status**: COMPLETE
**Architecture Type**: Monolithic (Modular)
**Deployment**: Containerized (Docker/Coolify)
