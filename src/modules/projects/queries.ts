/**
 * Projects Queries
 * 
 * Read-only data fetching for projects module.
 * These are used in Server Components and cached appropriately.
 */

import { db } from '@/lib/db';
import { 
  projects, 
  statuses, 
  tasks, 
  subtasks, 
  labels, 
  taskLabels,
  type Project,
  type Status,
  type Task,
  type Subtask,
  type Label,
} from '@/lib/db/schema';
import { eq, and, asc, gte, lte, isNull, isNotNull, inArray, sql } from 'drizzle-orm';
import { getCurrentSession } from '@/lib/security/session';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface ProjectWithStats extends Project {
  taskCount: number;
  completedCount: number;
}

export interface ProjectWithStatuses extends Project {
  statuses: StatusWithTasks[];
  labels: Label[];
}

export interface StatusWithTasks extends Status {
  tasks: TaskWithDetails[];
}

export interface TaskWithDetails extends Task {
  subtasks: Subtask[];
  labels: Label[];
}

// ============================================
// PROJECT QUERIES
// ============================================

/**
 * Get all projects for current user
 */
export async function getProjects(): Promise<Project[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  return db
    .select()
    .from(projects)
    .where(and(
      eq(projects.user_id, session.id),
      eq(projects.is_archived, false)
    ))
    .orderBy(asc(projects.created_at));
}

/**
 * Get a single project by ID (includes full kanban data)
 */
export async function getProject(projectId: string): Promise<ProjectWithStatuses | null> {
  const session = await getCurrentSession();
  if (!session) {
    return null;
  }

  // Get project
  const projectResult = await db
    .select()
    .from(projects)
    .where(and(
      eq(projects.id, projectId),
      eq(projects.user_id, session.id)
    ))
    .limit(1);

  if (projectResult.length === 0) {
    return null;
  }

  const project = projectResult[0];

  // Get statuses
  const statusesResult = await db
    .select()
    .from(statuses)
    .where(eq(statuses.project_id, projectId))
    .orderBy(asc(statuses.sort_order));

  // Get all tasks for this project
  const tasksResult = await db
    .select()
    .from(tasks)
    .where(eq(tasks.project_id, projectId))
    .orderBy(asc(tasks.sort_order));

  // Get all subtasks for these tasks
  const taskIds = tasksResult.map(t => t.id);
  const subtasksResult = taskIds.length > 0
    ? await db
        .select()
        .from(subtasks)
        .where(inArray(subtasks.task_id, taskIds)) // Optimized to use inArray
        .orderBy(asc(subtasks.sort_order))
    : [];

  // Get all task labels
  const labelsResult = await db
    .select()
    .from(labels)
    .where(eq(labels.project_id, projectId));

  // Optimization: Fetch only relevant task_labels if needed, or fetch all for project
  // Since we don't have project_id in task_labels, we must use taskIds
  const taskLabelsResult = taskIds.length > 0
    ? await db.select().from(taskLabels).where(inArray(taskLabels.task_id, taskIds))
    : [];

  // Build nested structure
  const statusesWithTasks: StatusWithTasks[] = statusesResult.map(status => ({
    ...status,
    tasks: tasksResult
      .filter(t => t.status_id === status.id)
      .map(task => ({
        ...task,
        subtasks: subtasksResult.filter(s => s.task_id === task.id),
        labels: taskLabelsResult
          .filter(tl => tl.task_id === task.id)
          .map(tl => labelsResult.find(l => l.id === tl.label_id)!)
          .filter(Boolean),
      })),
  }));

  return {
    ...project,
    statuses: statusesWithTasks,
    labels: labelsResult,
  };
}

/**
 * Get tasks for a project (flat list)
 */
export async function getTasksForProject(projectId: string): Promise<Task[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Verify ownership
  const project = await db
    .select({ user_id: projects.user_id })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (project.length === 0 || project[0].user_id !== session.id) {
    return [];
  }

  return db
    .select()
    .from(tasks)
    .where(eq(tasks.project_id, projectId))
    .orderBy(asc(tasks.sort_order));
}



/**
 * Get tasks for Gantt chart (includes due dates)
 */
export async function getTasksForGantt(projectId: string): Promise<Task[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Verify ownership
  const project = await db
    .select({ user_id: projects.user_id })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (project.length === 0 || project[0].user_id !== session.id) {
    return [];
  }

  // Only tasks with due dates
  return db
    .select()
    .from(tasks)
    .where(and(
      eq(tasks.project_id, projectId),
      isNotNull(tasks.due_date)
    ))
    .orderBy(asc(tasks.due_date));
}

/**
 * Get tasks for calendar view (all projects, by date range)
 */
export async function getTasksForCalendar(
  startDate: string,
  endDate: string
): Promise<Task[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Optimized query with JOIN
  // We select only tasks, but filter by project ownership
  const result = await db
    .select({
        id: tasks.id,
        project_id: tasks.project_id,
        status_id: tasks.status_id,
        assignee_id: tasks.assignee_id,
        parent_task_id: tasks.parent_task_id,
        title: tasks.title,
        description: tasks.description,
        priority: tasks.priority,
        due_date: tasks.due_date,
        estimated_minutes: tasks.estimated_minutes,
        actual_minutes: tasks.actual_minutes,
        sort_order: tasks.sort_order,
        is_completed: tasks.is_completed,
        completed_at: tasks.completed_at,
        created_at: tasks.created_at,
        updated_at: tasks.updated_at,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.project_id, projects.id))
    .where(and(
      eq(projects.user_id, session.id),
      gte(tasks.due_date, startDate),
      lte(tasks.due_date, endDate)
    ))
    .orderBy(asc(tasks.due_date));

    return result;
}

/**
 * Get labels for a project
 */
export async function getLabelsForProject(projectId: string): Promise<Label[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  // Verify ownership
  const project = await db
    .select({ user_id: projects.user_id })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (project.length === 0 || project[0].user_id !== session.id) {
    return [];
  }

  return db
    .select()
    .from(labels)
    .where(eq(labels.project_id, projectId));
}

/**
 * Get today's tasks (for dashboard)
 */
export async function getTodaysTasks(): Promise<Task[]> {
  const session = await getCurrentSession();
  if (!session) {
    return [];
  }

  const today = new Date().toISOString().split('T')[0];

  // Optimized query with JOIN
  // Avoids inArray issues and ensures one clean query
  const result = await db
    .select({
        id: tasks.id,
        project_id: tasks.project_id,
        status_id: tasks.status_id,
        assignee_id: tasks.assignee_id,
        parent_task_id: tasks.parent_task_id,
        title: tasks.title,
        description: tasks.description,
        priority: tasks.priority,
        due_date: tasks.due_date,
        estimated_minutes: tasks.estimated_minutes,
        actual_minutes: tasks.actual_minutes,
        sort_order: tasks.sort_order,
        is_completed: tasks.is_completed,
        completed_at: tasks.completed_at,
        created_at: tasks.created_at,
        updated_at: tasks.updated_at,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.project_id, projects.id))
    .where(and(
      eq(projects.user_id, session.id),
      sql.raw(`"tasks"."due_date" = '${today}'`),
      eq(tasks.is_completed, false)
    ));
    
    return result;
}
