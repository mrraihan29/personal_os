# DESIGN SPEC 01b: SECURITY UI
> "Security you can see."

This spec explicitly defines the interfaces for security events (Lockout, Masking) mandated by the Phase 2 Security Architecture.

## 1. ACCOUNT LOCKOUT SCREEN (Session Terminated)
**Trigger**: 5 failed login attempts or administrative revoke.
**Goal**: Visually distinct state (Blackout) that prevents further interaction.

### ASCII Concept
```
+-------------------------------------------------------------+
|                                                             |
|   [ ICON: LOCK (Red, Large) ]                               |
|                                                             |
|   # ACCOUNT LOCKED                                          |
|   Too many failed attempts.                                 |
|                                                             |
|   +-----------------------------------------------------+   |
|   | [Countdown Timer] Try again in 14:59                |   | <--- Font: JetBrains Mono
|   +-----------------------------------------------------+   |
|                                                             |
|  [ BUTTON: CONTACT ADMIN ]                                  |
|                                                             |
+-------------------------------------------------------------+
```
**(Style Note)**: Fullscreen overlay. `bg-black`, `text-white` (Inverted Neo-Brutalism).

---

## 2. SENSITIVE DATA MASKING
**Trigger**: Financial amounts > 1M or specific Privacy Mode toggle.
**Goal**: Obscure value while maintaining layout/width.

### ASCII Concept
```
Standard:
+---------------------+
| TOTAL BALANCE       |
| Rp 150.000.000,00   |
+---------------------+

Masked (Blur Pattern):
+---------------------+
| TOTAL BALANCE       |
| Rp [///////]        | <--- "Glitch" or Blur effect
+---------------------+
```

### Component: `<SecurityMask />`
- **Props**: `value: string`, `visible: boolean`
- **Effect**: CSS Filter `blur(4px)` or font substitution with block characters `█`.
- **Toggle**: Click icon `[Eye]` to reveal (requires re-auth if critical).

---

## 3. AUDIT LOG ROW
**Trigger**: Admin viewing logs.
**Goal**: Dense, scannable security events.

### ASCII Concept
```
+--------------------------------------------------------------+
| [WARN] LOGIN_FAILED | 192.168.1.1 | 2024-01-26 14:00 | [>]   |
+--------------------------------------------------------------+
^ Border-left: Red (3px)
```

## IMPLEMENTATION PLAN
1. **`<LockoutScreen />`**: Fullscreen component in Layout.
2. **`<MaskedValue />`**: Atom component for finance.
3. **Privacy Toggle**: Global store (Zustand) state.
