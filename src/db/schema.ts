import { mysqlTable, int, varchar, text, mysqlEnum, date, timestamp, json } from 'drizzle-orm/mysql-core'
import { STATUS, PRIORITY, TASK_TYPE, SPRINT_STATUS } from '../types'

export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const sprints = mysqlTable('sprints', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  status: mysqlEnum('status', SPRINT_STATUS).default('planned').notNull(),
  startDate: date('start_date'),
  endDate: date('end_date'),
})

export const tasks = mysqlTable('tasks', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: mysqlEnum('status', STATUS).default('backlog').notNull(),
  priority: mysqlEnum('priority', PRIORITY).default('medium').notNull(),
  type: mysqlEnum('type', TASK_TYPE).default('feature').notNull(),
  sprintId: int('sprint_id').references(() => sprints.id),
  storyPoints: int('story_points'),
  dueDate: date('due_date'),
  assigneeId: int('assignee_id').references(() => users.id),
  aiPmNotes: text('ai_pm_notes'),
  tags: json('tags').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
})
