/**
 * Projects Server Actions
 * 
 * Implements CRUD operations for projects, tasks, subtasks, labels.
 * Per Phase 4 Implementation Plan - Section 6.1
 */

'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { 
  projects, 
  statuses, 
  tasks, 
  subtasks, 
  labels, 
  taskLabels,
  comments,
  users,
  type Project,
  type Status,
  type Task,
  type Subtask,
  type Label,
} from '@/lib/db/schema';
import { eq, ne, and, asc, desc } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';
import {
  createProjectSchema,
  updateProjectSchema,
  createStatusSchema,
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  createSubtaskSchema,
  createLabelSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
  type CreateStatusInput,
  type CreateTaskInput,
  type UpdateTaskInput,
  type UpdateTaskStatusInput,
  type CreateSubtaskInput,
  type CreateLabelInput,
  createCommentSchema,
  type CreateCommentInput,
} from '@/lib/validation/projects';

// Action result type (shared with auth)
export type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// ============================================
// PROJECTS CRUD
// ============================================

/**
 * Create a new project with default statuses (To Do, In Progress, Done)
 */
export async function createProject(input: CreateProjectInput): Promise<ActionResult<Project>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Create project
    const [project] = await db
      .insert(projects)
      .values({
        user_id: session.id,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        color: parsed.data.color,
      })
      .returning();

    // Create default statuses
    await db.insert(statuses).values([
      { project_id: project.id, name: 'To Do', color: '#F3F4F6', sort_order: 0, is_done: false },
      { project_id: project.id, name: 'In Progress', color: '#FFF503', sort_order: 1, is_done: false },
      { project_id: project.id, name: 'Done', color: '#00FF85', sort_order: 2, is_done: true },
    ]);

    revalidatePath('/projects');
    return { success: true, data: project };
  } catch (error) {
    console.error('[createProject] Error:', error);
    return { success: false, error: 'Failed to create project' };
  }
}

/**
 * Update an existing project
 */
export async function updateProject(
  projectId: string, 
  input: UpdateProjectInput
): Promise<ActionResult<Project>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: projects.user_id })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Project not found' };
    }

    const [updated] = await db
      .update(projects)
      .set({
        ...parsed.data,
        updated_at: new Date(),
      })
      .where(eq(projects.id, projectId))
      .returning();

    revalidatePath('/projects');
    revalidatePath(`/projects/${projectId}`);
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateProject] Error:', error);
    return { success: false, error: 'Failed to update project' };
  }
}

/**
 * Delete a project (cascades to all related data)
 */
export async function deleteProject(projectId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const existing = await db
      .select({ user_id: projects.user_id })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (existing.length === 0 || existing[0].user_id !== session.id) {
      return { success: false, error: 'Project not found' };
    }

    await db.delete(projects).where(eq(projects.id, projectId));

    revalidatePath('/projects');
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteProject] Error:', error);
    return { success: false, error: 'Failed to delete project' };
  }
}

// ... existing code ...

/**
 * Get simple project list for search/dropdowns
 */
export async function getProjectsList(): Promise<ActionResult<{ id: string; name: string }[]>> {
  const session = await getCurrentSession();
  if (!session) return { success: false, error: 'Not authenticated' };

  try {
    const list = await db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(and(
        eq(projects.user_id, session.id),
        eq(projects.is_archived, false)
      ))
      .orderBy(asc(projects.name));
    
    return { success: true, data: list };
  } catch (error) {
    console.error('[getProjectsList] Error:', error);
    return { success: false, error: 'Failed to fetch projects' };
  }
}

/**
 * Archive/unarchive a project
 */
export async function archiveProject(
  projectId: string, 
  archive: boolean = true
): Promise<ActionResult<Project>> {
  return updateProject(projectId, { is_archived: archive });
}

// ============================================
// STATUSES (Kanban Columns)
// ============================================

/**
 * Create a new status column for a project
 */
export async function createStatus(input: CreateStatusInput): Promise<ActionResult<Status>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify project ownership
    const project = await db
      .select({ user_id: projects.user_id })
      .from(projects)
      .where(eq(projects.id, parsed.data.projectId))
      .limit(1);

    if (project.length === 0 || project[0].user_id !== session.id) {
      return { success: false, error: 'Project not found' };
    }

    // Get max sort order
    const maxOrder = await db
      .select({ max: statuses.sort_order })
      .from(statuses)
      .where(eq(statuses.project_id, parsed.data.projectId))
      .orderBy(desc(statuses.sort_order))
      .limit(1);

    const sortOrder = (maxOrder[0]?.max ?? -1) + 1;

    const [status] = await db
      .insert(statuses)
      .values({
        project_id: parsed.data.projectId,
        name: parsed.data.name,
        color: parsed.data.color,
        sort_order: sortOrder,
        is_done: parsed.data.is_done,
      })
      .returning();

    revalidatePath(`/projects/${parsed.data.projectId}`);
    return { success: true, data: status };
  } catch (error) {
    console.error('[createStatus] Error:', error);
    return { success: false, error: 'Failed to create status' };
  }
}

// ============================================
// TASKS CRUD
// ============================================

/**
 * Create a new task
 */
export async function createTask(input: CreateTaskInput): Promise<ActionResult<Task>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify project ownership
    const project = await db
      .select({ user_id: projects.user_id })
      .from(projects)
      .where(eq(projects.id, parsed.data.projectId))
      .limit(1);

    if (project.length === 0 || project[0].user_id !== session.id) {
      return { success: false, error: 'Project not found' };
    }

    // Get first status if not provided
    let statusId = parsed.data.statusId;
    if (!statusId) {
      const firstStatus = await db
        .select({ id: statuses.id })
        .from(statuses)
        .where(eq(statuses.project_id, parsed.data.projectId))
        .orderBy(asc(statuses.sort_order))
        .limit(1);

      if (firstStatus.length === 0) {
        return { success: false, error: 'Project has no statuses' };
      }
      statusId = firstStatus[0].id;
    }

    // Get max sort order in status
    const maxOrder = await db
      .select({ max: tasks.sort_order })
      .from(tasks)
      .where(eq(tasks.status_id, statusId))
      .orderBy(desc(tasks.sort_order))
      .limit(1);

    const sortOrder = (maxOrder[0]?.max ?? -1) + 1;

    const [task] = await db
      .insert(tasks)
      .values({
        project_id: parsed.data.projectId,
        status_id: statusId,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        priority: parsed.data.priority ?? 'none',
        due_date: parsed.data.dueDate ?? null,
        assignee_id: parsed.data.assigneeId ?? null,
        sort_order: sortOrder,
      })
      .returning();

    revalidatePath(`/projects/${parsed.data.projectId}`);
    return { success: true, data: task };
  } catch (error) {
    console.error('[createTask] Error:', error);
    return { success: false, error: 'Failed to create task' };
  }
}

/**
 * Update an existing task
 */
export async function updateTask(
  taskId: string, 
  input: UpdateTaskInput
): Promise<ActionResult<Task>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership through project
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    const updateData: Partial<Task> = {
      ...parsed.data,
      assignee_id: parsed.data.assigneeId, // Explicitly map assigneeId -> assignee_id. Note: undefined skips update, null sets to null.
      updated_at: new Date(),
    };

    // Remove camelCase fields from updateData before sending to DB if necessary, 
    // but Drizzle/Partial<Task> might complain about unknown keys if we pass parsed.data directly.
    // Let's be explicit to avoid "assigneeId" column error.
    delete (updateData as any).assigneeId; 

    // Handle completion
    if (parsed.data.is_completed !== undefined) {
      updateData.completed_at = parsed.data.is_completed ? new Date() : null;
    }

    const [updated] = await db
      .update(tasks)
      .set(updateData)
      .where(eq(tasks.id, taskId))
      .returning();

    revalidatePath(`/projects/${task[0].project_id}`);
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateTask] Error:', error);
    return { success: false, error: 'Failed to update task' };
  }
}

/**
 * Delete a task
 */
export async function deleteTask(taskId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership through project
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    await db.delete(tasks).where(eq(tasks.id, taskId));

    revalidatePath(`/projects/${task[0].project_id}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteTask] Error:', error);
    return { success: false, error: 'Failed to delete task' };
  }
}

/**
 * Update task status (Kanban drag & drop)
 * Per Sequence Diagram 4 - includes completion logic
 */
export async function updateTaskStatus(
  input: UpdateTaskStatusInput
): Promise<ActionResult<Task>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = updateTaskStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify ownership
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, parsed.data.taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    // Check if target status is a "done" column
    const status = await db
      .select({ is_done: statuses.is_done })
      .from(statuses)
      .where(eq(statuses.id, parsed.data.statusId))
      .limit(1);

    if (status.length === 0) {
      return { success: false, error: 'Status not found' };
    }

    const isDone = status[0].is_done;

    // Get all other tasks in the target column
    const existingTasks = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(
        eq(tasks.status_id, parsed.data.statusId),
        ne(tasks.id, parsed.data.taskId) // Exclude the task being moved
      ))
      .orderBy(asc(tasks.sort_order));

    // Insert the task into the correct position locally
    const targetIndex = parsed.data.sortOrder;
    const newOrderIds = [
      ...existingTasks.slice(0, targetIndex).map(t => t.id),
      parsed.data.taskId,
      ...existingTasks.slice(targetIndex).map(t => t.id)
    ];

    // Update all tasks with new dense sort orders
    await db.transaction(async (tx) => {
        // 1. Update the moved task first
        await tx
          .update(tasks)
          .set({
            status_id: parsed.data.statusId,
            sort_order: targetIndex,
            is_completed: isDone,
            completed_at: isDone ? new Date() : null,
            updated_at: new Date(),
          })
          .where(eq(tasks.id, parsed.data.taskId));

        // 2. Update neighbors if needed
        // Optimization: only update those after the insertion point or if we are reordering
        for (let i = 0; i < newOrderIds.length; i++) {
            const id = newOrderIds[i];
            if (id !== parsed.data.taskId) { // Already updated above
                 await tx.update(tasks).set({ sort_order: i }).where(eq(tasks.id, id));
            } else if (i !== targetIndex) {
                 // Should not happen with above logic, but safety check
                 await tx.update(tasks).set({ sort_order: i }).where(eq(tasks.id, id));
            }
        }
    });

    // Validating by returning the updated task
    const [updated] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, parsed.data.taskId));

    revalidatePath(`/projects/${task[0].project_id}`);
    revalidatePath('/dashboard'); // Update dashboard task counts
    return { success: true, data: updated };
  } catch (error) {
    console.error('[updateTaskStatus] Error:', error);
    return { success: false, error: 'Failed to update task status' };
  }
}

/**
 * Toggle task completion
 */
export async function toggleTaskComplete(taskId: string): Promise<ActionResult<Task>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Get current state
    const task = await db
      .select({ 
        is_completed: tasks.is_completed,
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    const newCompleted = !task[0].is_completed;

    const [updated] = await db
      .update(tasks)
      .set({
        is_completed: newCompleted,
        completed_at: newCompleted ? new Date() : null,
        updated_at: new Date(),
      })
      .where(eq(tasks.id, taskId))
      .returning();

    revalidatePath(`/projects/${task[0].project_id}`);
    revalidatePath('/dashboard');
    return { success: true, data: updated };
  } catch (error) {
    console.error('[toggleTaskComplete] Error:', error);
    return { success: false, error: 'Failed to toggle task' };
  }
}

// ============================================
// SUBTASKS
// ============================================

/**
 * Create a subtask
 */
export async function createSubtask(input: CreateSubtaskInput): Promise<ActionResult<Subtask>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createSubtaskSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify task ownership
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, parsed.data.taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    // Get max sort order
    const maxOrder = await db
      .select({ max: subtasks.sort_order })
      .from(subtasks)
      .where(eq(subtasks.task_id, parsed.data.taskId))
      .orderBy(desc(subtasks.sort_order))
      .limit(1);

    const sortOrder = (maxOrder[0]?.max ?? -1) + 1;

    const [subtask] = await db
      .insert(subtasks)
      .values({
        task_id: parsed.data.taskId,
        title: parsed.data.title,
        sort_order: sortOrder,
      })
      .returning();

    revalidatePath(`/projects/${task[0].project_id}`);
    return { success: true, data: subtask };
  } catch (error) {
    console.error('[createSubtask] Error:', error);
    return { success: false, error: 'Failed to create subtask' };
  }
}

/**
 * Toggle subtask completion
 */
export async function toggleSubtask(subtaskId: string): Promise<ActionResult<Subtask>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const subtask = await db
      .select({ 
        is_completed: subtasks.is_completed,
        task_id: subtasks.task_id,
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(subtasks)
      .innerJoin(tasks, eq(subtasks.task_id, tasks.id))
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(subtasks.id, subtaskId))
      .limit(1);

    if (subtask.length === 0 || subtask[0].user_id !== session.id) {
      return { success: false, error: 'Subtask not found' };
    }

    const [updated] = await db
      .update(subtasks)
      .set({ is_completed: !subtask[0].is_completed })
      .where(eq(subtasks.id, subtaskId))
      .returning();

    revalidatePath(`/projects/${subtask[0].project_id}`);
    return { success: true, data: updated };
  } catch (error) {
    console.error('[toggleSubtask] Error:', error);
    return { success: false, error: 'Failed to toggle subtask' };
  }
}

/**
 * Delete a subtask
 */
export async function deleteSubtask(subtaskId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const subtask = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(subtasks)
      .innerJoin(tasks, eq(subtasks.task_id, tasks.id))
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(subtasks.id, subtaskId))
      .limit(1);

    if (subtask.length === 0 || subtask[0].user_id !== session.id) {
      return { success: false, error: 'Subtask not found' };
    }

    await db.delete(subtasks).where(eq(subtasks.id, subtaskId));

    revalidatePath(`/projects/${subtask[0].project_id}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteSubtask] Error:', error);
    return { success: false, error: 'Failed to delete subtask' };
  }
}

// ============================================
// LABELS
// ============================================

/**
 * Create a label
 */
export async function createLabel(input: CreateLabelInput): Promise<ActionResult<Label>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createLabelSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Verify project ownership
    const project = await db
      .select({ user_id: projects.user_id })
      .from(projects)
      .where(eq(projects.id, parsed.data.projectId))
      .limit(1);

    if (project.length === 0 || project[0].user_id !== session.id) {
      return { success: false, error: 'Project not found' };
    }

    const [label] = await db
      .insert(labels)
      .values({
        project_id: parsed.data.projectId,
        name: parsed.data.name,
        color: parsed.data.color,
      })
      .returning();

    revalidatePath(`/projects/${parsed.data.projectId}`);
    return { success: true, data: label };
  } catch (error) {
    console.error('[createLabel] Error:', error);
    return { success: false, error: 'Failed to create label' };
  }
}

/**
 * Delete a label
 */
export async function deleteLabel(labelId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify ownership
    const label = await db
      .select({ 
        project_id: labels.project_id,
        user_id: projects.user_id,
      })
      .from(labels)
      .innerJoin(projects, eq(labels.project_id, projects.id))
      .where(eq(labels.id, labelId))
      .limit(1);

    if (label.length === 0 || label[0].user_id !== session.id) {
      return { success: false, error: 'Label not found' };
    }

    await db.delete(labels).where(eq(labels.id, labelId));

    revalidatePath(`/projects/${label[0].project_id}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[deleteLabel] Error:', error);
    return { success: false, error: 'Failed to delete label' };
  }
}

/**
 * Attach a label to a task
 */
export async function attachLabel(taskId: string, labelId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify task ownership
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    // Check if already attached
    const existing = await db
      .select()
      .from(taskLabels)
      .where(and(
        eq(taskLabels.task_id, taskId),
        eq(taskLabels.label_id, labelId)
      ))
      .limit(1);

    if (existing.length > 0) {
      return { success: true, data: undefined }; // Already attached
    }

    await db.insert(taskLabels).values({
      task_id: taskId,
      label_id: labelId,
    });

    revalidatePath(`/projects/${task[0].project_id}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[attachLabel] Error:', error);
    return { success: false, error: 'Failed to attach label' };
  }
}

/**
 * Detach a label from a task
 */
export async function detachLabel(taskId: string, labelId: string): Promise<ActionResult<void>> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Verify task ownership
    const task = await db
      .select({ 
        project_id: tasks.project_id,
        user_id: projects.user_id,
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(eq(tasks.id, taskId))
      .limit(1);

    if (task.length === 0 || task[0].user_id !== session.id) {
      return { success: false, error: 'Task not found' };
    }

    await db
      .delete(taskLabels)
      .where(and(
        eq(taskLabels.task_id, taskId),
        eq(taskLabels.label_id, labelId)
      ));

    revalidatePath(`/projects/${task[0].project_id}`);
    return { success: true, data: undefined };
  } catch (error) {
    console.error('[detachLabel] Error:', error);
    return { success: false, error: 'Failed to detach label' };
  }
}

// ============================================
// COMMENTS
// ============================================

export type TaskDetails = Task & {
    project: Project;
    status: Status;
    subtasks: Subtask[];
    comments: (typeof comments.$inferSelect & { user: { name: string; image: string | null } })[];
    labels: Label[];
    assignee: { id: string; name: string | null; avatar_url: string | null } | null;
    project_statuses: Status[];
    project_labels: Label[];
}

/**
 * Get full task details including subtasks, comments, labels
 */
export async function getTaskDetails(taskId: string): Promise<ActionResult<TaskDetails>> {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }
  
    try {
      // Fetch task with security check
      // Note: We need to parallelize this effectively, but Drizzle doesn't have deep nested include yet like Prisma
      // Detailed queries:
      

      const taskRes = await db
        .select({
            ...tasks, // Spread all task fields
            assignee: {
                id: users.id,
                name: users.name,
                avatar_url: users.avatar_url
            }
        })
        .from(tasks)
        .leftJoin(users, eq(tasks.assignee_id, users.id))
        .where(eq(tasks.id, taskId))
        .limit(1);
      
      if (taskRes.length === 0) return { success: false, error: 'Task not found' };
      const task = taskRes[0];

      // Check project ownership
      const projectRes = await db
        .select()
        .from(projects)
        .where(eq(projects.id, task.project_id))
        .limit(1);

      if (projectRes.length === 0 || projectRes[0].user_id !== session.id) {
          return { success: false, error: 'Access denied' };
      }
      const project = projectRes[0];

      // Fetch related data
      // 1. Status
      const statusRes = await db.select().from(statuses).where(eq(statuses.id, task.status_id)).limit(1);
      
      // 2. Subtasks
      const subtasksRes = await db
        .select()
        .from(subtasks)
        .where(eq(subtasks.task_id, taskId))
        .orderBy(asc(subtasks.sort_order));
        
      // 3. Comments with Author
      const commentsRes = await db
        .select({
            id: comments.id,
            task_id: comments.task_id,
            user_id: comments.user_id,
            content: comments.content,
            created_at: comments.created_at,
            updated_at: comments.updated_at,
            user: {
                name: users.name,
                image: users.avatar_url
            }
        })
        .from(comments)
        .innerJoin(users, eq(comments.user_id, users.id))
        .where(eq(comments.task_id, taskId))
        .orderBy(asc(comments.created_at));

      // 4. Labels
      const labelsRes = await db
        .select({
            id: labels.id,
            project_id: labels.project_id,
            name: labels.name,
            color: labels.color
        })
        .from(labels)
        .innerJoin(taskLabels, eq(labels.id, taskLabels.label_id))
        .innerJoin(taskLabels, eq(labels.id, taskLabels.label_id))
        .where(eq(taskLabels.task_id, taskId));

      // 5. Project Statuses (for Picker)
      const projectStatusesRes = await db
        .select()
        .from(statuses)
        .where(eq(statuses.project_id, task.project_id))
        .orderBy(asc(statuses.sort_order));

      // 6. Project Labels (for Picker)
      const projectLabelsRes = await db
        .select()
        .from(labels)
        .where(eq(labels.project_id, task.project_id))
        .orderBy(asc(labels.name));

      const details: TaskDetails = {
          ...task,
          project,
          status: statusRes[0],
          subtasks: subtasksRes,
          comments: commentsRes,
          labels: labelsRes,
          project_statuses: projectStatusesRes,
          project_labels: projectLabelsRes
      };

      return { success: true, data: details };

    } catch (error) {
      console.error('[getTaskDetails] Error:', error);
      return { success: false, error: 'Failed to fetch task details' };
    }
}

/**
 * Create a comment
 */
export async function createComment(input: CreateCommentInput): Promise<ActionResult<void>> {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }
  
    const parsed = createCommentSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    try {
        // Verify task ownership
        const task = await db
          .select({ 
            project_id: tasks.project_id, 
            user_id: projects.user_id 
          })
          .from(tasks)
          .innerJoin(projects, eq(tasks.project_id, projects.id))
          .where(eq(tasks.id, parsed.data.taskId))
          .limit(1);

        if (task.length === 0 || task[0].user_id !== session.id) {
            return { success: false, error: 'Task not found' };
        }

        await db.insert(comments).values({
            task_id: parsed.data.taskId,
            user_id: session.id,
            content: parsed.data.content
        });

        // Revalidate the project page because it might update comment counts (future) 
        // OR simply to ensure fresh state if we load details via server components
        revalidatePath(`/projects/${task[0].project_id}`); 

        return { success: true, data: undefined };

    } catch (error) {
        console.error('[createComment] Error:', error);
        return { success: false, error: 'Failed to create comment' };
    }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string): Promise<ActionResult<void>> {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
        const comment = await db
            .select({
                user_id: comments.user_id,
                task_id: comments.task_id
            })
            .from(comments)
            .where(eq(comments.id, commentId))
            .limit(1);
        
        if (comment.length === 0) return { success: false, error: 'Comment not found' };

        // Allow deletion if user owns the comment OR owns the project (admin of project)
        // For simplicity now: only comment owner
        if (comment[0].user_id !== session.id) {
            return { success: false, error: 'Not authorized' };
        }

        await db.delete(comments).where(eq(comments.id, commentId));
        
        // Retrieve task to get project_id for revalidation
        const task = await db
            .select({ project_id: tasks.project_id })
            .from(tasks)
            .where(eq(tasks.id, comment[0].task_id))
            .limit(1);
            
        if (task.length > 0) {
            revalidatePath(`/projects/${task[0].project_id}`);
        }

        return { success: true, data: undefined };
    } catch (error) {
        console.error('[deleteComment] Error:', error);
        return { success: false, error: 'Failed to delete comment' };
    }
}
