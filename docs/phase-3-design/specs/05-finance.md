# DESIGN SPEC 05: FINANCE TRACKER MODULE
> "Your Money. Under Control."

This spec defines the personal finance management UI.
Derived from **SRS Section 3.5 (FR-FIN)**.

## 1. DATA MODEL RECAP (From Phase 2)
- **Account**: Wallet, Bank, E-Wallet. Has `name`, `type`, `balance`.
- **Category**: Income or Expense. Has `name`, `type`, `icon`, `color`.
- **Transaction**: A ledger entry. Has `amount`, `date`, `description`, `category_id`, `account_id`.
- **Budget**: A spending limit per Category per month.

## 2. ACCOUNTS OVERVIEW (FR-FIN-001)

### ASCII Concept
```
+-----------------------------------------------------------------------+
| ACCOUNTS OVERVIEW                                              [+Add] |
+-----------------------------------------------------------------------+
| +------------------+ +------------------+ +------------------+         |
| | 💳 BCA BANK      | | 💵 CASH WALLET   | | 📱 GOPAY         |         |
| | Rp [///////]     | | Rp [///////]     | | Rp [///////]     |         |
| | (Masked)         | |                  | |                  |         |
| +------------------+ +------------------+ +------------------+         |
+-----------------------------------------------------------------------+
```

### Style Rules
- Uses `<Card>` component with `shadow-hard`.
- Balance uses `<MaskedValue>` (Spec-01b) by default.
- Account Type Icon: Lucide Icons.

## 3. TRANSACTION LIST (FR-FIN-003, 014)

### ASCII Concept
```
+-------------+------------------------------------------+--------------+
| DATE        | DESCRIPTION                              | AMOUNT       |
+-------------+------------------------------------------+--------------+
| 27 Jan      | ☕ Coffee - Starbucks         [Food]    | - Rp 75.000  | <-- Red
+-------------+------------------------------------------+--------------+
| 26 Jan      | 💼 Salary - January           [Income]  | + Rp 25.000K | <-- Green
+-------------+------------------------------------------+--------------+
| 25 Jan      | 🏠 Rent Payment               [Housing] | - Rp 5.000K  |
+-------------+------------------------------------------+--------------+
```

### Style Rules
- Uses `<DataGrid>` component (Spec-02b).
- **Income Row**: `text-green-600`, prefix `+`.
- **Expense Row**: `text-red-600`, prefix `-`.
- **Amount**: Uses `<MaskedValue>` when Privacy Mode is ON.

## 4. BUDGET CARDS (FR-FIN-007, 008)

### ASCII Concept
```
+---------------------+  +---------------------+
| 🍔 FOOD             |  | 🚗 TRANSPORT        |
| Budget: Rp 2.000K   |  | Budget: Rp 1.500K   |
| [===========      ] |  | [================== ]|
| Used: 60% (1.2M)    |  | Used: 95% (1.42M)   | <-- bg-danger if > 90%
+---------------------+  +---------------------+
```

### Style Rules
- **Progress Bar**: `bg-black`, height `8px`, no rounded corners.
- **Threshold**:
  - `< 75%`: `bg-primary` (Blue).
  - `75-90%`: `bg-secondary` (Orange).
  - `> 90%`: `bg-danger` (Red).

## 5. MONTHLY REPORT (FR-FIN-010, 011)

### ASCII Concept
```
+-----------------------------------------------------------------------+
| JANUARY 2026 REPORT                                                   |
+-----------------------------------------------------------------------+
| Total Income:   Rp 25.000.000                                         |
| Total Expense:  Rp 12.500.000                                         |
| Net Savings:    Rp 12.500.000  (+50%)                                 |
+-----------------------------------------------------------------------+
| [ PIE CHART: Expense by Category ]                                    |
| - Food: 30%                                                           |
| - Transport: 20%                                                      |
| - Entertainment: 15%                                                  |
| - Others: 35%                                                         |
+-----------------------------------------------------------------------+
```

## 6. IMPLEMENTATION PLAN
- **Page**: `src/app/finance/page.tsx` (Main Finance View)
- **Components**:
  - `src/components/finance/account-card.tsx`
  - `src/components/finance/transaction-list.tsx`
  - `src/components/finance/budget-card.tsx`
