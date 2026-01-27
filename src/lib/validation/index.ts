/**
 * Validation Module Exports
 * 
 * Centralizes all Zod validation schemas.
 */

// Auth schemas
export {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  type LoginInput,
  type RegisterInput,
  type ChangePasswordInput,
} from './auth';

// Projects schemas
export {
  createProjectSchema,
  updateProjectSchema,
  createStatusSchema,
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  createSubtaskSchema,
  createLabelSchema,
  createCommentSchema,
  priorityEnum,
  type CreateProjectInput,
  type UpdateProjectInput,
  type CreateStatusInput,
  type CreateTaskInput,
  type UpdateTaskInput,
  type UpdateTaskStatusInput,
  type CreateSubtaskInput,
  type CreateLabelInput,
  type CreateCommentInput,
  type Priority,
} from './projects';

// Knowledge schemas
export {
  createPageSchema,
  updatePageSchema,
  movePageSchema,
  blockSchema,
  blockTypeEnum,
  saveBlocksSchema,
  createTagSchema,
  searchPagesSchema,
  type CreatePageInput,
  type UpdatePageInput,
  type MovePageInput,
  type BlockInput,
  type BlockType,
  type SaveBlocksInput,
  type CreateTagInput,
  type SearchPagesInput,
} from './knowledge';

// Finance schemas
export {
  accountTypeEnum,
  createAccountSchema,
  updateAccountSchema,
  categoryTypeEnum,
  createCategorySchema,
  updateCategorySchema,
  transactionTypeEnum,
  createTransactionSchema,
  updateTransactionSchema,
  transactionFiltersSchema,
  budgetPeriodEnum,
  createBudgetSchema,
  updateBudgetSchema,
  frequencyEnum,
  createRecurringSchema,
  updateRecurringSchema,
  type AccountType,
  type CreateAccountInput,
  type UpdateAccountInput,
  type CategoryType,
  type CreateCategoryInput,
  type UpdateCategoryInput,
  type TransactionType,
  type CreateTransactionInput,
  type UpdateTransactionInput,
  type TransactionFilters,
  type BudgetPeriod,
  type CreateBudgetInput,
  type UpdateBudgetInput,
  type Frequency,
  type CreateRecurringInput,
  type UpdateRecurringInput,
} from './finance';
