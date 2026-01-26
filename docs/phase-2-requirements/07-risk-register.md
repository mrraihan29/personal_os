# RISK REGISTER
# Project: mrraihan Personal OS
# Version: 1.0
# Date: 2026-01-26

> Identifikasi, analisis, dan rencana mitigasi untuk semua risiko proyek.

---

## 1. RISK ASSESSMENT METHODOLOGY

### 1.1 Probability Scale

| Level | Probability | Description |
|-------|-------------|-------------|
| 1 | Rare | < 10% chance |
| 2 | Unlikely | 10-25% chance |
| 3 | Possible | 25-50% chance |
| 4 | Likely | 50-75% chance |
| 5 | Almost Certain | > 75% chance |

### 1.2 Impact Scale

| Level | Impact | Description |
|-------|--------|-------------|
| 1 | Negligible | Minor inconvenience, easily fixed |
| 2 | Minor | Some disruption, workaround available |
| 3 | Moderate | Significant impact, requires effort to fix |
| 4 | Major | Serious impact, significant resources needed |
| 5 | Critical | Project failure, data loss, security breach |

### 1.3 Risk Score Matrix

```
              IMPACT
              1   2   3   4   5
        5  |  5  10  15  20  25 |  ← Critical Zone (≥15)
        4  |  4   8  12  16  20 |
PROB    3  |  3   6   9  12  15 |  ← High Zone (9-14)
        2  |  2   4   6   8  10 |  ← Medium Zone (4-8)
        1  |  1   2   3   4   5 |  ← Low Zone (1-3)
```

---

## 2. RISK REGISTER

### 2.1 Technical Risks

| ID | Risk | Category | Prob | Impact | Score | Priority |
|----|------|----------|------|--------|-------|----------|
| T-001 | Database corruption/loss | Data | 2 | 5 | 10 | HIGH |
| T-002 | Security vulnerability exploited | Security | 2 | 5 | 10 | HIGH |
| T-003 | Performance degradation over time | Performance | 3 | 3 | 9 | HIGH |
| T-004 | Third-party dependency breaking change | Dependency | 3 | 3 | 9 | HIGH |
| T-005 | VPS downtime | Infrastructure | 2 | 4 | 8 | MEDIUM |
| T-006 | Session hijacking | Security | 2 | 4 | 8 | MEDIUM |
| T-007 | Data migration failure | Data | 2 | 4 | 8 | MEDIUM |
| T-008 | Browser compatibility issues | Compatibility | 2 | 2 | 4 | LOW |
| T-009 | Mobile responsive issues | UI/UX | 3 | 2 | 6 | MEDIUM |
| T-010 | Block editor data format change | Data | 2 | 3 | 6 | MEDIUM |

### 2.2 Operational Risks

| ID | Risk | Category | Prob | Impact | Score | Priority |
|----|------|----------|------|--------|-------|----------|
| O-001 | Google Calendar API rate limit | Integration | 2 | 2 | 4 | LOW |
| O-002 | Cloudflare R2 service disruption | Storage | 1 | 3 | 3 | LOW |
| O-003 | SSL certificate expiration | Security | 1 | 4 | 4 | LOW |
| O-004 | Backup failure | Data | 2 | 5 | 10 | HIGH |
| O-005 | Recurring job failure | Automation | 2 | 3 | 6 | MEDIUM |

### 2.3 Development Risks

| ID | Risk | Category | Prob | Impact | Score | Priority |
|----|------|----------|------|--------|-------|----------|
| D-001 | Scope creep | Project | 3 | 3 | 9 | HIGH |
| D-002 | Complex feature underestimated | Planning | 3 | 3 | 9 | HIGH |
| D-003 | Technical debt accumulation | Code Quality | 3 | 2 | 6 | MEDIUM |
| D-004 | Testing coverage insufficient | Quality | 2 | 3 | 6 | MEDIUM |
| D-005 | Documentation outdated | Maintenance | 3 | 2 | 6 | MEDIUM |

---

## 3. DETAILED RISK ANALYSIS & MITIGATION

### T-001: Database Corruption/Loss

| Attribute | Value |
|-----------|-------|
| **ID** | T-001 |
| **Risk** | Database file corruption atau kehilangan data |
| **Category** | Data |
| **Probability** | 2 (Unlikely) |
| **Impact** | 5 (Critical) |
| **Score** | 10 (HIGH) |
| **Trigger** | Hardware failure, software bug, human error |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Daily Backup | Preventive | Automated backup ke external storage setiap 00:00 |
| Transaction Integrity | Preventive | Gunakan database transactions untuk operasi kritis |
| Point-in-Time Recovery | Detective | Enable PostgreSQL WAL archiving |
| Backup Verification | Detective | Weekly test restore ke environment terpisah |
| Off-site Backup | Preventive | Sync backup ke Cloudflare R2 |

**Contingency Plan:**
1. Identify data loss scope
2. Stop application (maintenance mode)
3. Restore from latest backup
4. Verify data integrity
5. Resume operation
6. Post-mortem analysis

---

### T-002: Security Vulnerability Exploited

| Attribute | Value |
|-----------|-------|
| **ID** | T-002 |
| **Risk** | Attacker mengeksploitasi kerentanan keamanan |
| **Category** | Security |
| **Probability** | 2 (Unlikely) |
| **Impact** | 5 (Critical) |
| **Score** | 10 (HIGH) |
| **Trigger** | SQL injection, XSS, auth bypass, etc. |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Input Validation | Preventive | Zod schemas untuk semua input |
| Parameterized Queries | Preventive | Drizzle ORM (no raw SQL) |
| Security Headers | Preventive | CSP, HSTS, X-Frame-Options |
| Rate Limiting | Preventive | 100 req/min per IP, 5 login attempts |
| Dependency Audit | Detective | `npm audit` di CI/CD |
| Audit Logging | Detective | Log semua auth events |

**Contingency Plan:**
1. Detect breach (audit logs, monitoring)
2. Isolate affected components
3. Rotate all secrets (session keys, API keys)
4. Force logout all sessions
5. Patch vulnerability
6. Notify if data exposed
7. Post-mortem & hardening

---

### T-003: Performance Degradation Over Time

| Attribute | Value |
|-----------|-------|
| **ID** | T-003 |
| **Risk** | Aplikasi semakin lambat seiring data bertambah |
| **Category** | Performance |
| **Probability** | 3 (Possible) |
| **Impact** | 3 (Moderate) |
| **Score** | 9 (HIGH) |
| **Trigger** | Large datasets, missing indexes, N+1 queries |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Proper Indexing | Preventive | Index pada semua FK dan query columns |
| Query Optimization | Preventive | Drizzle query analysis, avoid N+1 |
| Pagination | Preventive | Max 50 items per page |
| Caching | Preventive | unstable_cache untuk dashboard aggregates |
| Monitoring | Detective | Track query times, Lighthouse audits |
| Data Archival | Corrective | Archive old tasks/transactions yearly |

**Metrics to Monitor:**
- API response time (target < 200ms)
- Database query time (target < 100ms p95)
- Lighthouse Performance score (target > 90)

---

### T-004: Third-Party Dependency Breaking Change

| Attribute | Value |
|-----------|-------|
| **ID** | T-004 |
| **Risk** | Update dependency menyebabkan breaking change |
| **Category** | Dependency |
| **Probability** | 3 (Possible) |
| **Impact** | 3 (Moderate) |
| **Score** | 9 (HIGH) |
| **Trigger** | Next.js, Drizzle, shadcn/ui major updates |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Version Pinning | Preventive | Lock dependency versions in package.json |
| Changelog Review | Preventive | Review changelogs sebelum update |
| Staging Test | Detective | Test updates di environment terpisah |
| Gradual Updates | Preventive | Update satu dependency at a time |
| Fallback Plan | Corrective | Keep previous version backup |

**High-Risk Dependencies:**
- Next.js (major versions)
- Drizzle ORM (schema changes)
- Novel.js (data format)
- Auth.js (breaking changes)

---

### T-005: VPS Downtime

| Attribute | Value |
|-----------|-------|
| **ID** | T-005 |
| **Risk** | VPS Hostinger mengalami downtime |
| **Category** | Infrastructure |
| **Probability** | 2 (Unlikely) |
| **Impact** | 4 (Major) |
| **Score** | 8 (MEDIUM) |
| **Trigger** | Provider outage, maintenance, DDoS |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Status Monitoring | Detective | Uptime monitoring (UptimeRobot, Healthchecks.io) |
| Alerting | Detective | Email/Telegram notification on downtime |
| Graceful Degradation | Corrective | Static "maintenance" page via Cloudflare |
| Provider SLA | Preventive | Choose provider with 99.9% SLA |

**Contingency Plan:**
1. Receive downtime alert
2. Check provider status page
3. If prolonged: Enable maintenance page via Cloudflare
4. Wait for recovery or contact support
5. Verify data integrity after recovery

---

### O-004: Backup Failure

| Attribute | Value |
|-----------|-------|
| **ID** | O-004 |
| **Risk** | Backup otomatis gagal tanpa diketahui |
| **Category** | Data |
| **Probability** | 2 (Unlikely) |
| **Impact** | 5 (Critical) |
| **Score** | 10 (HIGH) |
| **Trigger** | Disk full, job error, permission issue |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| Backup Alerting | Detective | Alert jika backup job gagal |
| Backup Verification | Detective | Daily check backup file exists & size > 0 |
| Retention Policy | Preventive | Keep 7 daily + 4 weekly backups |
| Multiple Destinations | Preventive | Local + Cloudflare R2 |
| Test Restore | Detective | Monthly test restore to verify |

---

### D-001: Scope Creep

| Attribute | Value |
|-----------|-------|
| **ID** | D-001 |
| **Risk** | Scope bertambah tanpa kontrol |
| **Category** | Project Management |
| **Probability** | 3 (Possible) |
| **Impact** | 3 (Moderate) |
| **Score** | 9 (HIGH) |
| **Trigger** | New ideas, "quick additions", perfectionism |

**Mitigation Strategies:**

| Strategy | Type | Action |
|----------|------|--------|
| MoSCoW Prioritization | Preventive | Strict P0/P1/P2 classification |
| MVP Focus | Preventive | Complete P0 before any P1/P2 |
| Change Control | Preventive | Document any scope changes |
| Timeboxing | Preventive | Fixed iterations (weekly) |
| Backlog Management | Preventive | Ideas go to backlog, not current sprint |

---

## 4. RISK MONITORING DASHBOARD

### 4.1 Current Risk Status

| Priority | Count | Action Required |
|----------|-------|-----------------|
| 🔴 CRITICAL (≥15) | 0 | Immediate action |
| 🟠 HIGH (9-14) | 6 | Active monitoring, mitigation in place |
| 🟡 MEDIUM (4-8) | 7 | Periodic review |
| 🟢 LOW (1-3) | 2 | Accept |

### 4.2 Risk Review Schedule

| Activity | Frequency | Owner |
|----------|-----------|-------|
| Risk monitoring | Weekly | Project Owner |
| Mitigation review | Bi-weekly | Project Owner |
| Full risk assessment | Monthly | Project Owner |
| Backup verification | Weekly | Automated + Manual |
| Security audit | Monthly | Security scan |

---

## 5. CONTINGENCY BUDGET

| Risk Category | Contingency Time | Notes |
|---------------|------------------|-------|
| Security incident | 2-4 hours | Immediate response required |
| Data recovery | 4-8 hours | Depends on backup size |
| Dependency fix | 2-4 hours | Per dependency |
| Performance fix | 4-8 hours | Profiling + optimization |
| Total buffer | 20% of timeline | Built into project schedule |

---

**Document Status**: COMPLETE
**Total Risks Identified**: 15
**High Priority Risks**: 6
**Review Cycle**: Monthly
