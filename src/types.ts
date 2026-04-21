export const STATUS = ['backlog', 'todo', 'in_progress', 'review', 'done', 'blocked'] as const
export const PRIORITY = ['critical', 'high', 'medium', 'low'] as const
export const TASK_TYPE = ['feature', 'bug', 'improvement', 'research', 'chore'] as const
export const SPRINT_STATUS = ['active', 'completed', 'planned'] as const

export type Status = typeof STATUS[number]
export type Priority = typeof PRIORITY[number]
export type TaskType = typeof TASK_TYPE[number]
export type SprintStatus = typeof SPRINT_STATUS[number]
