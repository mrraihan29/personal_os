/**
 * Projects Validation Schemas
 * 
 * Zod schemas for validating project-related inputs.
 * Per Phase 4 Implementation Plan - Section 6.2
 */

import { z } from 'zod';

// ============================================
// PROJECT SCHEMAS
// ============================================

export const createProjectSchema = z.object({
  name: z.string()
    .min(1, 'Project name is required')
    .max(255, 'Project name must be at most 255 characters'),
  description: z.string().optional(),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional()
    .default('#38DBFF'), // Neon Cyan
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  name: z.string()
    .min(1, 'Project name is required')
    .max(255, 'Project name must be at most 255 characters')
    .optional(),
  description: z.string().nullable().optional(),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional(),
  is_archived: z.boolean().optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

// ============================================
// STATUS SCHEMAS
// ============================================

export const createStatusSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  name: z.string()
    .min(1, 'Status name is required')
    .max(50, 'Status name must be at most 50 characters'),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
    .optional()
    .default('#F3F4F6'),
  is_done: z.boolean().optional().default(false),
});

export type CreateStatusInput = z.infer<typeof createStatusSchema>;

// ============================================
// TASK SCHEMAS
// ============================================

export const priorityEnum = z.enum(['none', 'low', 'medium', 'high', 'urgent']);
export type Priority = z.infer<typeof priorityEnum>;

export const createTaskSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  title: z.string()
    .min(1, 'Task title is required')
    .max(500, 'Task title must be at most 500 characters'),
  description: z.string().optional(),
  priority: priorityEnum.optional().default('none'),
  dueDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .optional()
    .nullable(),
  statusId: z.string().uuid('Invalid status ID').optional(),
  assigneeId: z.string().uuid('Invalid assignee ID').nullable().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
  title: z.string()
    .min(1, 'Task title is required')
    .max(500, 'Task title must be at most 500 characters')
    .optional(),
  description: z.string().nullable().optional(),
  priority: priorityEnum.optional(),
  dueDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .nullable()
    .optional(),
  is_completed: z.boolean().optional(),
  assigneeId: z.string().uuid('Invalid assignee ID').nullable().optional(),
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const updateTaskStatusSchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
  statusId: z.string().uuid('Invalid status ID'),
  sortOrder: z.number().int().min(0),
});

export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;

// ============================================
// SUBTASK SCHEMAS
// ============================================

export const createSubtaskSchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
  title: z.string()
    .min(1, 'Subtask title is required')
    .max(500, 'Subtask title must be at most 500 characters'),
});

export type CreateSubtaskInput = z.infer<typeof createSubtaskSchema>;

// ============================================
// LABEL SCHEMAS
// ============================================

export const createLabelSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  name: z.string()
    .min(1, 'Label name is required')
    .max(50, 'Label name must be at most 50 characters'),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
});

export type CreateLabelInput = z.infer<typeof createLabelSchema>;

// ============================================
// COMMENT SCHEMAS
// ============================================

export const createCommentSchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
  content: z.string()
    .min(1, 'Comment content is required')
    .max(5000, 'Comment must be at most 5000 characters'),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
