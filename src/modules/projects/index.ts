/**
 * Projects Module Exports
 */

// Server Actions
export {
  createProject,
  updateProject,
  deleteProject,
  archiveProject,
  createStatus,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  toggleTaskComplete,
  createSubtask,
  toggleSubtask,
  deleteSubtask,
  createLabel,
  deleteLabel,
  attachLabel,
  detachLabel,
  type ActionResult,
} from './actions';

// Queries
export {
  getProjects,
  getProject,
  getTasksForProject,
  getTasksForGantt,
  getTasksForCalendar,
  getLabelsForProject,
  getTodaysTasks,
  type ProjectWithStats,
  type ProjectWithStatuses,
  type StatusWithTasks,
  type TaskWithDetails,
} from './queries';
