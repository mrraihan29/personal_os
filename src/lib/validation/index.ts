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
