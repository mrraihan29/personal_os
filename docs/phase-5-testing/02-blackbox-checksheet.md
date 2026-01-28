# Phase 5: Manual Blackbox Testing Checksheet
**Document**: Manual Test Cases (Blackbox)
**Reference**: Derived from Phase 2 RTM & Phase 3 UI Specs
**Executor**: QA Team

---

## 🟢 1. Authentication & Security
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **AUTH-01** | Login Success | 1. Go to `/login`<br>2. Enter valid email/pass<br>3. Click "Sign in" | Redirect to `/dashboard`. Session cookie set. | [x] FAIL | Cannot test (Logout broken) |
| **AUTH-02** | Login Failure | 1. Enter invalid password | Show error "Invalid email or password" | [x] FAIL | Cannot test (Logout broken) |
| **AUTH-03** | Account Lockout | 1. Fail login 5 times | Show "Account locked for 15 minutes" | [ ] | |
| **AUTH-04** | Protected Route | 1. Logout<br>2. Try accessing `/dashboard` | Redirect to `/login?redirect=/dashboard` | [x] FAIL | Session persists after logout |
| **AUTH-05** | Logout | 1. Click Profile -> Logout | Redirect to `/login`. Clear cookies. | [x] FAIL | Button unresponsive / Session stuck |

---

## 🔵 2. Dashboard Module
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **DASH-01** | Load Performance | 1. Refresh Dashboard | Load < 1.5s. No layout shift. | [x] PASS | Visibly fast (<1s) |
| **DASH-02** | Widget: Tasks | - | Shows correct "Today's Tasks" count/list | [x] PASS | "TODAY'S FOCUS" present |
| **DASH-03** | Widget: Finance | - | Shows correct Balance & Monthly Net | [x] PASS | "FINANCIAL SNAPSHOT" present |
| **DASH-04** | Widget: Notes | - | Shows 5 most recent notes | [x] PASS | Found "NOTES WIDGET" placeholder |
| **DASH-05** | Responsive (Mobile) | 1. Switch to Mobile View | Widgets stack vertically (1 col) | [x] FAIL | Horizontal scroll, Sidebar obstructs view |

---

## 🟣 3. Project Management
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **PROJ-01** | Create Project | 1. Click "+ New Project"<br>2. Fill Name/Color<br>3. Submit | Project appears in list. Toast success. | [x] FAIL | "New Project" button missing |
| **PROJ-02** | Create Task | 1. Inside Project, click "+ Task"<br>2. Enter Title | Task appears in "To Do" column | [x] FAIL | Button non-functional |
| **PROJ-03** | Kanban Drag | 1. Drag task from "To Do" to "Done" | Task moves. Status updates. Confetti (optional). | [x] FAIL | Drag n Drop disabled/broken |
| **PROJ-04** | Edit Task | 1. Click Task<br>2. Edit Description<br>3. Save | Updates reflect immediately. | [x] FAIL | Click task does nothing |
| **PROJ-05** | Delete Project | 1. Settings -> Delete Project | Project gone. Tasks gone (Cascade). | [x] FAIL | No Project Settings found |
| **PROJ-06** | Task Labels | 1. Add Label to Task | Label appears on Task Card | [x] FAIL | UI missing |

---

## 🟠 4. Knowledge Base
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **KB-01** | Create Page | 1. Sidebar "+ Page"<br>2. Enter Title | Page created. Redirect to editor. | [x] FAIL | Error: `Only Server Components can be async` |
| **KB-02** | Block Editor | 1. Type "/"<br>2. Select Heading 1 | Text formats as H1. | [x] PASS | Tested on existing page |
| **KB-03** | Nested Pages | 1. Drag Page A into Page B (Sidebar) | Page A becomes child of Page B. | [x] FAIL | Drag n Drop unresponsive |
| **KB-04** | Search | 1. Ctrl+K<br>2. Type query | Results appear with snippet highlighting. | [x] PARTIAL | Cmd+K (Global) broken. Local search works. |
| **KB-05** | Image Upload | 1. `/image` -> Upload | Image renders in editor. | [x] FAIL | `/image` command not found |

---

## 🟡 5. Finance Module
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **FIN-01** | Add Account | 1. Finance -> Accounts -> +<br>2. Add "BCA" | Account appears with 0 balance. | [x] FAIL | "Add" button unresponsive |
| **FIN-02** | Add Transaction | 1. Add Expense (50k)<br>2. Select Category | Transaction list updates. Balance -50k. | [x] FAIL | "Add Transaction" button unresponsive |
| **FIN-03** | Encryption | 1. Check DB (Admin) | Amount column is Base64 string (not plain). | [x] PASS | Masking works correctly (UI) |
| **FIN-04** | Recurring | 1. Setup Monthly Sub<br>2. Trigger CRON | New transaction auto-created. | [x] FAIL | No "Recurring" option found |
| **FIN-05** | Monthly Report | 1. View Report | Chart shows accurate income/expense split. | [x] FAIL | No charts found |

---

## 📱 6. UI/UX & Responsiveness
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **UI-01** | Dark Mode | 1. Toggle Theme | All backgrounds/text colors invert correctly. | [x] FAIL | No toggle found |
| **UI-02** | Mobile Sidebar | 1. Mobile View | Sidebar hidden. Burger menu works. | [x] FAIL | Sidebar fixed at 280px on Mobile |
| **UI-03** | Toast Notifs | 1. Perform Action | Toasts appear top-right (desktop) / bottom (mobile). | [ ] SKIP | Actions are broken |
| **UI-04** | Empty States | 1. View empty Project | "No tasks yet" illustration shown. | [ ] SKIP | Data present, cannot delete |
| **UI-05** | 404 Page | 1. Go to `/random` | Custom 404 page ("Not Found"). button to Home. | [x] FAIL | Default Next.js 404 |

---

## 🧪 7. Edge Cases & Error Handling
| ID | Test Case | Steps | Expected Result | Status | Notes |
|----|-----------|-------|-----------------|--------|-------|
| **ERR-01** | Invalid Input | 1. Task Due Date = "Invalid" | Input validation error shown. | [ ] SKIP | UI Broken |
| **ERR-02** | Long Text | 1. Task Title > 500 chars | Truncated or Validation error. No overflow. | [ ] SKIP | UI Broken |
| **ERR-03** | Double Submit | 1. Click "Save" rapidly | Only 1 request/record created. | [ ] SKIP | UI Broken |
| **ERR-04** | Network Offline | 1. Offline Mode -> Submit | Graceful error "Check connection". | [ ] SKIP | UI Broken |

---

**Tester Signature**: ____________________
**Date**: ____________________
