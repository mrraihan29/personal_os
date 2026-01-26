# SECURITY ARCHITECTURE
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

> Dokumentasi lengkap arsitektur keamanan sistem, kontrol, dan prosedur.

---

## 1. SECURITY OVERVIEW

### 1.1 Security Principles

| Principle | Implementation |
|-----------|----------------|
| **Defense in Depth** | Multiple security layers (network, application, data) |
| **Least Privilege** | Users/processes get minimum required access |
| **Fail Secure** | On error, default to deny access |
| **Security by Design** | Security built into architecture, not bolted on |
| **Zero Trust** | Verify every request, trust nothing implicitly |

### 1.2 Security Classification

| Data Type | Classification | Protection Level |
|-----------|----------------|------------------|
| Passwords | Confidential | Argon2id hashed |
| Financial amounts | Confidential | AES-256-GCM encrypted |
| Session tokens | Confidential | Hashed, HTTP-only cookies |
| User data (tasks, notes) | Internal | Access control, soft delete |
| Audit logs | Internal | Append-only, retention policy |
| Public metadata | Public | Standard protection |

---

## 2. SECURITY ARCHITECTURE DIAGRAM

```mermaid
flowchart TB
    subgraph Internet["🌐 Internet"]
        Attacker["Potential Attacker"]
        User["Legitimate User"]
    end
    
    subgraph EdgeSecurity["🛡️ Edge Security Layer"]
        CF["Cloudflare"]
        subgraph CFFeatures["Cloudflare Features"]
            WAF["Web Application Firewall"]
            DDoS["DDoS Protection"]
            BotMgmt["Bot Management"]
            RateLimit1["Edge Rate Limiting"]
        end
    end
    
    subgraph TransportSecurity["🔒 Transport Layer"]
        TLS["TLS 1.3"]
        CertMgmt["Certificate Management<br/>(Auto-renew)"]
    end
    
    subgraph AppSecurity["🔐 Application Layer"]
        subgraph Middleware["Request Pipeline"]
            SecHeaders["Security Headers"]
            RateLimit2["App Rate Limiting"]
            Auth["Authentication Check"]
            CSRF2["CSRF Protection"]
        end
        
        subgraph AuthSystem["Authentication System"]
            Login["Login Handler"]
            Session["Session Manager"]
            Logout["Logout Handler"]
        end
        
        subgraph InputValidation["Input Validation"]
            Zod["Zod Schema Validation"]
            Sanitize["Input Sanitization"]
        end
        
        subgraph AccessControl["Access Control"]
            RouteGuard["Route Guards"]
            ResourceOwner["Resource Ownership Check"]
        end
    end
    
    subgraph DataSecurity["🗄️ Data Layer"]
        subgraph Encryption["Encryption"]
            PasswordHash["Password Hashing<br/>(Argon2id)"]
            DataEncrypt["Amount Encryption<br/>(AES-256-GCM)"]
        end
        
        subgraph Database["Database Security"]
            ParamQuery["Parameterized Queries"]
            TxIsolation["Transaction Isolation"]
        end
        
        subgraph AuditSystem["Audit & Monitoring"]
            AuditLog["Audit Logger"]
            AlertSystem["Alert System"]
        end
    end
    
    %% Flow
    Attacker --> CF
    User --> CF
    CF --> TLS
    TLS --> Middleware
    Middleware --> AuthSystem
    Middleware --> InputValidation
    AuthSystem --> AccessControl
    InputValidation --> AccessControl
    AccessControl --> Encryption
    AccessControl --> Database
    Database --> AuditLog
```

---

## 3. AUTHENTICATION SECURITY

### 3.1 Password Security

```mermaid
flowchart LR
    subgraph Input["User Input"]
        Password["Plaintext Password"]
    end
    
    subgraph Processing["Server Processing"]
        Validate["Validate Length >= 8"]
        Argon2["Argon2id Hash"]
    end
    
    subgraph Storage["Storage"]
        DB[(Database)]
    end
    
    subgraph Verification["Login Verification"]
        Compare["Argon2 Verify"]
    end
    
    Password --> Validate
    Validate --> Argon2
    Argon2 --> DB
    
    DB --> Compare
    Password --> Compare
```

**Argon2id Configuration:**

```typescript
const ARGON2_CONFIG = {
  type: argon2.argon2id,  // Hybrid mode (side-channel + GPU resistant)
  memoryCost: 65536,       // 64 MB
  timeCost: 3,             // 3 iterations
  parallelism: 4,          // 4 threads
  hashLength: 32,          // 256 bits
  saltLength: 16,          // 128 bits
};
```

### 3.2 Session Management

```mermaid
sequenceDiagram
    participant U as User
    participant S as Server
    participant DB as Database
    
    Note over U,DB: Login Flow
    U->>S: POST /login (email, password)
    S->>S: Validate credentials
    S->>S: Generate 32-byte random token
    S->>S: Hash token (SHA-256)
    S->>DB: Store session (tokenHash, userId, expires)
    S->>U: Set-Cookie: session=<token>, HttpOnly, Secure, SameSite=Lax
    
    Note over U,DB: Subsequent Requests
    U->>S: GET /protected (Cookie: session=<token>)
    S->>S: Hash received token
    S->>DB: Lookup by tokenHash
    alt Valid session
        S->>U: 200 OK (protected content)
    else Invalid/Expired
        S->>U: 401 Redirect to login
    end
    
    Note over U,DB: Logout Flow
    U->>S: POST /logout
    S->>DB: DELETE session
    S->>S: Log audit event
    S->>U: Clear cookie, redirect to /login
```

**Session Cookie Configuration:**

```typescript
const SESSION_COOKIE_CONFIG = {
  name: '__session',
  httpOnly: true,          // Not accessible via JavaScript
  secure: true,            // HTTPS only
  sameSite: 'lax',         // CSRF protection
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days
};
```

### 3.3 Brute Force Protection

```mermaid
stateDiagram-v2
    [*] --> Normal: User attempts login
    
    Normal --> Attempt1: Failed login
    Attempt1 --> Attempt2: Failed login
    Attempt2 --> Attempt3: Failed login
    Attempt3 --> Attempt4: Failed login
    Attempt4 --> Locked: 5th failed login
    
    Locked --> Normal: 15 minutes elapsed
    
    Normal --> [*]: Successful login
    Attempt1 --> [*]: Successful login
    Attempt2 --> [*]: Successful login
    Attempt3 --> [*]: Successful login
    Attempt4 --> [*]: Successful login
    
    note right of Locked
        failed_login_attempts = 5
        locked_until = NOW() + 15min
    end note
```

**Rate Limiting Configuration:**

| Endpoint | Limit | Window | Block Duration |
|----------|-------|--------|----------------|
| `/api/auth/login` | 5 attempts | Per account | 15 minutes |
| `/api/*` | 100 requests | Per IP per minute | 1 minute |
| `/api/auth/*` | 20 requests | Per IP per minute | 1 minute |

---

## 4. DATA ENCRYPTION

### 4.1 Encryption Architecture

```mermaid
flowchart TB
    subgraph AtRest["📦 Data at Rest"]
        subgraph Encrypted["Encrypted Data"]
            FinAmount["Financial Amounts<br/>AES-256-GCM"]
        end
        
        subgraph Hashed["Hashed Data"]
            Passwords["Passwords<br/>Argon2id"]
            SessionTokens["Session Tokens<br/>SHA-256"]
        end
        
        subgraph Plaintext["Standard Data"]
            Tasks["Tasks"]
            Pages["Pages"]
            Projects["Projects"]
        end
    end
    
    subgraph InTransit["🔄 Data in Transit"]
        TLS13["TLS 1.3<br/>HTTPS Only"]
    end
    
    subgraph KeyManagement["🔑 Key Management"]
        EnvKey["ENCRYPTION_KEY<br/>(Environment Variable)"]
        Rotation["Key Rotation<br/>(Manual, as needed)"]
    end
    
    KeyManagement --> Encrypted
```

### 4.2 AES-256-GCM Implementation

```typescript
// lib/security/encryption.ts

import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;          // 128 bits
const AUTH_TAG_LENGTH = 16;    // 128 bits
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex'); // 256 bits

interface EncryptedData {
  iv: Buffer;
  encrypted: Buffer;
  authTag: Buffer;
}

export function encrypt(plaintext: string): Buffer {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, KEY, iv, { authTagLength: AUTH_TAG_LENGTH });
  
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ]);
  
  const authTag = cipher.getAuthTag();
  
  // Format: IV (16) + AuthTag (16) + EncryptedData
  return Buffer.concat([iv, authTag, encrypted]);
}

export function decrypt(data: Buffer): string {
  const iv = data.subarray(0, IV_LENGTH);
  const authTag = data.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = data.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  
  const decipher = createDecipheriv(ALGORITHM, KEY, iv, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(authTag);
  
  return decipher.update(encrypted, undefined, 'utf8') + decipher.final('utf8');
}
```

### 4.3 Key Management

| Aspect | Implementation |
|--------|----------------|
| **Key Storage** | Environment variable (ENCRYPTION_KEY) |
| **Key Format** | 64 hex characters (256 bits) |
| **Key Generation** | `openssl rand -hex 32` |
| **Key Rotation** | Manual process with data re-encryption script |
| **Backup** | Secure offline storage |

**Key Generation Command:**
```bash
openssl rand -hex 32
# Output: a1b2c3d4e5f6... (64 characters)
```

---

## 5. SECURITY HEADERS

### 5.1 Header Configuration

```typescript
// middleware.ts

const securityHeaders = {
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // XSS protection (legacy browsers)
  'X-XSS-Protection': '1; mode=block',
  
  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // HSTS (1 year, include subdomains)
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  
  // Permissions policy
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  
  // Content Security Policy
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // For Next.js
    "style-src 'self' 'unsafe-inline'",                 // For Tailwind
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://www.googleapis.com",    // Google Calendar
    "frame-ancestors 'none'",
  ].join('; '),
};
```

### 5.2 Header Purpose Matrix

| Header | Purpose | Attack Mitigated |
|--------|---------|------------------|
| X-Frame-Options | Prevent iframe embedding | Clickjacking |
| X-Content-Type-Options | Prevent MIME sniffing | MIME confusion attacks |
| X-XSS-Protection | Browser XSS filter | Reflected XSS (legacy) |
| Referrer-Policy | Control referrer info | Information leakage |
| HSTS | Force HTTPS | SSL stripping, MITM |
| Permissions-Policy | Disable browser features | Feature abuse |
| CSP | Control resource loading | XSS, data injection |

---

## 6. INPUT VALIDATION & SANITIZATION

### 6.1 Validation Pipeline

```mermaid
flowchart LR
    Input["User Input"] --> Schema["Zod Schema"]
    Schema --> TypeCheck["Type Check"]
    TypeCheck --> FormatCheck["Format Validation"]
    FormatCheck --> Sanitize["Sanitization"]
    Sanitize --> Business["Business Logic"]
    
    Schema -->|Invalid| Error["400 Bad Request"]
    TypeCheck -->|Invalid| Error
    FormatCheck -->|Invalid| Error
```

### 6.2 Validation Rules

```typescript
// lib/validation/schemas.ts

import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .max(255, 'Email too long'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters'),
});

export const TaskSchema = z.object({
  title: z.string()
    .min(1, 'Title required')
    .max(200, 'Title too long')
    .trim(),
  description: z.string()
    .max(10000, 'Description too long')
    .optional()
    .transform(val => val ? sanitizeHtml(val) : val),
  priority: z.number()
    .min(0)
    .max(4),
  dueDate: z.coerce.date()
    .optional(),
});

export const TransactionSchema = z.object({
  type: z.enum(['income', 'expense', 'transfer']),
  amount: z.number()
    .positive('Amount must be positive')
    .max(999999999999, 'Amount too large'),
  date: z.coerce.date(),
  categoryId: z.string().uuid(),
  accountId: z.string().uuid(),
  description: z.string()
    .max(255)
    .optional()
    .transform(val => val ? sanitizeText(val) : val),
});
```

### 6.3 SQL Injection Prevention

```typescript
// ✅ SAFE: Parameterized queries via Drizzle ORM
const user = await db.query.users.findFirst({
  where: eq(users.email, userInput),  // Parameterized
});

// ❌ FORBIDDEN: Raw SQL with string interpolation
// NEVER DO THIS:
// const user = db.execute(`SELECT * FROM users WHERE email = '${userInput}'`);
```

---

## 7. AUDIT LOGGING

### 7.1 Audit Log Schema

```typescript
// Audit log structure
interface AuditLog {
  id: string;           // UUID
  userId: string | null; // null for system actions
  action: AuditAction;
  resourceType: string;
  resourceId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

type AuditAction = 
  | 'LOGIN'
  | 'LOGOUT'
  | 'LOGIN_FAILED'
  | 'PASSWORD_CHANGED'
  | 'SESSION_CREATED'
  | 'SESSION_EXPIRED'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE';
```

### 7.2 What Gets Logged

| Action | Data Logged | Retention |
|--------|-------------|-----------|
| Login success | userId, IP, timestamp, userAgent | 90 days |
| Login failed | email (masked), IP, timestamp | 90 days |
| Logout | userId, IP, timestamp | 90 days |
| Account locked | email, IP, lockDuration | 90 days |
| Transaction created | userId, amount (masked), type | 365 days |
| Financial data accessed | userId, IP, timestamp | 90 days |

### 7.3 Log Security

| Measure | Implementation |
|---------|----------------|
| **Immutability** | Append-only, no DELETE allowed |
| **Masking** | Sensitive data masked (email: j***@example.com) |
| **Retention** | Auto-delete after retention period |
| **Access** | Read-only access for admin |
| **Integrity** | Consider log signing for tamper detection |

---

## 8. SECURITY TESTING

### 8.1 Automated Security Checks

```bash
# CI/CD Security Pipeline

# 1. Dependency vulnerability scan
npm audit --audit-level=high

# 2. Static code analysis
npx eslint --ext .ts,.tsx . --config eslint-security.config.js

# 3. Secret detection
npx gitleaks detect --source .

# 4. Security headers check
python .agent/skills/vulnerability-scanner/scripts/security_scan.py .
```

### 8.2 Security Checklist

| Category | Check | Status |
|----------|-------|--------|
| **Authentication** | Passwords hashed with Argon2id | ⬜ |
| **Authentication** | Sessions use secure HTTP-only cookies | ⬜ |
| **Authentication** | Brute force protection (5 attempts, 15 min lock) | ⬜ |
| **Authorization** | Resource ownership verified for all actions | ⬜ |
| **Data Protection** | Financial amounts encrypted (AES-256-GCM) | ⬜ |
| **Data Protection** | No sensitive data in logs | ⬜ |
| **Input Validation** | All inputs validated via Zod | ⬜ |
| **Input Validation** | No raw SQL queries | ⬜ |
| **Headers** | HSTS enabled | ⬜ |
| **Headers** | CSP configured | ⬜ |
| **Headers** | X-Frame-Options: DENY | ⬜ |
| **Transport** | TLS 1.3 enforced | ⬜ |
| **Audit** | Auth events logged | ⬜ |
| **Dependencies** | No high/critical vulnerabilities | ⬜ |

---

## 9. INCIDENT RESPONSE PLAN

### 9.1 Security Incident Categories

| Severity | Examples | Response Time |
|----------|----------|---------------|
| **Critical** | Data breach, system compromise | Immediate (< 1 hour) |
| **High** | Vulnerability exploited, unauthorized access | < 4 hours |
| **Medium** | Suspicious activity, failed attack | < 24 hours |
| **Low** | Minor vulnerability discovered | < 1 week |

### 9.2 Response Procedures

```mermaid
flowchart TD
    Detect["1. DETECT<br/>Monitoring alert, user report"] --> Assess["2. ASSESS<br/>Determine severity, scope"]
    Assess --> Contain["3. CONTAIN<br/>Isolate affected systems"]
    Contain --> Eradicate["4. ERADICATE<br/>Remove threat, patch vulnerability"]
    Eradicate --> Recover["5. RECOVER<br/>Restore services, verify integrity"]
    Recover --> Review["6. REVIEW<br/>Post-mortem, update procedures"]
```

### 9.3 Critical Incident Checklist

1. ⬜ Enable maintenance mode
2. ⬜ Revoke all active sessions
3. ⬜ Rotate encryption keys
4. ⬜ Rotate API keys (Google, Cloudflare)
5. ⬜ Analyze audit logs
6. ⬜ Identify entry point
7. ⬜ Patch vulnerability
8. ⬜ Restore from clean backup if needed
9. ⬜ Verify data integrity
10. ⬜ Resume services
11. ⬜ Document incident
12. ⬜ Update security measures

---

**Document Status**: COMPLETE
**Security Level**: Production-Ready
**Last Review**: 2026-01-26
**Next Review**: Before deployment
