# ACTIVITY DIAGRAMS
# Project: mrraihan Personal OS

> Menggambarkan alur proses bisnis dan workflow sistem.

---

## 1. Login Flow

```mermaid
flowchart TD
    Start([Start]) --> OpenLogin[Open Login Page]
    OpenLogin --> EnterCreds[Enter Email & Password]
    EnterCreds --> Submit[Submit Form]
    Submit --> ValidateFormat{Valid Format?}
    
    ValidateFormat -->|No| ShowError1[Show Validation Error]
    ShowError1 --> EnterCreds
    
    ValidateFormat -->|Yes| CheckLocked{Account Locked?}
    
    CheckLocked -->|Yes| ShowLocked[Show Lock Message<br/>with Countdown]
    ShowLocked --> End1([End])
    
    CheckLocked -->|No| VerifyCreds{Verify Credentials}
    
    VerifyCreds -->|Invalid| IncrementFailed[Increment Failed Attempts]
    IncrementFailed --> CheckMaxAttempts{5+ Failed?}
    CheckMaxAttempts -->|Yes| LockAccount[Lock Account 15 min]
    LockAccount --> ShowLocked
    CheckMaxAttempts -->|No| ShowError2[Show Invalid Error]
    ShowError2 --> EnterCreds
    
    VerifyCreds -->|Valid| ResetAttempts[Reset Failed Attempts]
    ResetAttempts --> CreateSession[Create Session]
    CreateSession --> LogAudit[Log Audit Event]
    LogAudit --> Redirect[Redirect to Dashboard]
    Redirect --> End2([End])
```

---

## 2. Task Creation Flow

```mermaid
flowchart TD
    Start([Start]) --> ChooseMethod{Creation Method}
    
    ChooseMethod -->|Quick Add| QuickInput[Type Title + Enter]
    ChooseMethod -->|Full Form| OpenForm[Open Task Form]
    
    QuickInput --> CreateMinimal[Create Task with<br/>Title Only]
    CreateMinimal --> SetDefaults[Set Default:<br/>Status=Backlog<br/>Priority=None]
    
    OpenForm --> FillForm[Fill Task Details]
    FillForm --> Validate{Valid Data?}
    
    Validate -->|No| ShowErrors[Show Validation Errors]
    ShowErrors --> FillForm
    
    Validate -->|Yes| SaveTask[Save to Database]
    
    SetDefaults --> SaveTask
    SaveTask --> UpdateUI[Update UI<br/>Add to Kanban/List]
    UpdateUI --> LogActivity[Log Audit]
    LogActivity --> End([End])
```

---

## 3. Task Status Change Flow (Kanban Drag & Drop)

```mermaid
flowchart TD
    Start([Start]) --> DragTask[Drag Task Card]
    DragTask --> DropOnColumn[Drop on Target Column]
    DropOnColumn --> CheckValid{Valid Drop Target?}
    
    CheckValid -->|No| RevertPosition[Revert to Original]
    RevertPosition --> End1([End])
    
    CheckValid -->|Yes| UpdateStatus[Update Task Status]
    UpdateStatus --> UpdateSortOrder[Update Sort Order]
    UpdateSortOrder --> CheckDone{Is Done Column?}
    
    CheckDone -->|Yes| MarkCompleted[Set is_completed=true<br/>Set completed_at=now]
    CheckDone -->|No| Continue[Continue]
    
    MarkCompleted --> SaveDB[Save to Database]
    Continue --> SaveDB
    SaveDB --> OptimisticUI[Update UI Immediately]
    OptimisticUI --> SyncServer[Sync with Server]
    SyncServer --> End2([End])
```

---

## 4. Block Editor Flow

```mermaid
flowchart TD
    Start([Start]) --> OpenPage[Open Page]
    OpenPage --> LoadBlocks[Load Existing Blocks]
    LoadBlocks --> DisplayEditor[Display Editor]
    
    DisplayEditor --> UserAction{User Action}
    
    UserAction -->|Type| ContentChange[Modify Block Content]
    UserAction -->|/ Command| ShowMenu[Show Command Menu]
    UserAction -->|Drag Block| ReorderBlocks[Reorder Blocks]
    UserAction -->|Delete| DeleteBlock[Remove Block]
    
    ShowMenu --> SelectType[Select Block Type]
    SelectType --> InsertBlock[Insert New Block]
    InsertBlock --> ContentChange
    
    ContentChange --> Debounce[Debounce 1 second]
    ReorderBlocks --> Debounce
    DeleteBlock --> Debounce
    
    Debounce --> AutoSave[Auto-save to Server]
    AutoSave --> ShowSaved[Show Saved Indicator]
    ShowSaved --> DisplayEditor
```

---

## 5. Transaction Entry Flow

```mermaid
flowchart TD
    Start([Start]) --> ClickAdd[Click Add Transaction]
    ClickAdd --> OpenForm[Open Transaction Form]
    
    OpenForm --> SelectType{Select Type}
    SelectType -->|Income| SetIncome[Type = Income]
    SelectType -->|Expense| SetExpense[Type = Expense]
    SelectType -->|Transfer| SetTransfer[Type = Transfer]
    
    SetIncome --> FillDetails[Fill Amount, Date,<br/>Category, Account, Note]
    SetExpense --> FillDetails
    SetTransfer --> ShowTransferFields[Show From/To Accounts]
    ShowTransferFields --> FillTransfer[Fill Amount, Date,<br/>From, To, Note]
    
    FillDetails --> Validate{Valid?}
    FillTransfer --> Validate
    
    Validate -->|No| ShowErrors[Show Errors]
    ShowErrors --> FillDetails
    
    Validate -->|Yes| EncryptAmount[Encrypt Amount]
    EncryptAmount --> SaveTransaction[Save Transaction]
    SaveTransaction --> UpdateBalance[Update Account Balance]
    UpdateBalance --> UpdateBudget[Update Budget Usage]
    UpdateBudget --> RefreshUI[Refresh Transaction List]
    RefreshUI --> End([End])
```

---

## 6. Recurring Transaction Processing (System Job)

```mermaid
flowchart TD
    Start([Scheduled Job<br/>Daily 00:00]) --> FetchRecurring[Fetch Active Recurring<br/>WHERE next_due_date <= today]
    
    FetchRecurring --> Loop{More Items?}
    
    Loop -->|No| End([End Job])
    
    Loop -->|Yes| CreateTransaction[Create Transaction<br/>from Template]
    CreateTransaction --> UpdateBalance[Update Account Balance]
    UpdateBalance --> CalculateNext[Calculate Next Due Date]
    
    CalculateNext --> CheckEnd{Past End Date?}
    CheckEnd -->|Yes| Deactivate[Set is_active = false]
    CheckEnd -->|No| UpdateDueDate[Update next_due_date]
    
    Deactivate --> LogEvent[Log Event]
    UpdateDueDate --> LogEvent
    LogEvent --> Loop
```

---

## 7. Search Pages Flow

```mermaid
flowchart TD
    Start([Ctrl+K or Click]) --> OpenSearch[Open Search Modal]
    OpenSearch --> WaitInput[Wait for Input]
    
    WaitInput --> TypeQuery[Type Search Query]
    TypeQuery --> Debounce[Debounce 300ms]
    Debounce --> CheckLength{Length >= 2?}
    
    CheckLength -->|No| WaitInput
    CheckLength -->|Yes| ExecuteSearch[Full-text Search<br/>on Pages]
    
    ExecuteSearch --> HasResults{Results Found?}
    
    HasResults -->|No| ShowEmpty[Show No Results]
    ShowEmpty --> WaitInput
    
    HasResults -->|Yes| DisplayResults[Display Results<br/>Title + Preview]
    DisplayResults --> WaitSelect{User Selection}
    
    WaitSelect -->|Up/Down| Navigate[Navigate Results]
    Navigate --> WaitSelect
    
    WaitSelect -->|Enter or Click| OpenPage[Navigate to Page]
    OpenPage --> CloseModal[Close Modal]
    CloseModal --> End([End])
    
    WaitSelect -->|Escape| CloseModal
```
