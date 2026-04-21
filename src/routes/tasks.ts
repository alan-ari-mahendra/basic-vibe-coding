import Elysia, { t } from 'elysia'
import { db } from '../db'
import { tasks } from '../db/schema'
import { eq, and } from 'drizzle-orm'
import { STATUS, PRIORITY, TASK_TYPE } from '../types'

export const tasksRoute = new Elysia({ prefix: '/tasks' })
  .get('/', async ({ query }) => {
    const conditions = []
    if (query.status) conditions.push(eq(tasks.status, query.status as any))
    if (query.priority) conditions.push(eq(tasks.priority, query.priority as any))
    if (query.sprint) conditions.push(eq(tasks.sprintId, Number(query.sprint)))
    if (query.assignee) conditions.push(eq(tasks.assigneeId, Number(query.assignee)))

    const data = await db.select().from(tasks).where(conditions.length ? and(...conditions) : undefined)
    return { data }
  }, {
    query: t.Object({
      status: t.Optional(t.String()),
      priority: t.Optional(t.String()),
      sprint: t.Optional(t.String()),
      assignee: t.Optional(t.String()),
    })
  })
  .get('/:id', async ({ params, error }) => {
    const data = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, Number(params.id)) })
    if (!data) return error(404, { error: 'Task not found' })
    return { data }
  })
  .post('/', async ({ body }) => {
    const [result] = await db.insert(tasks).values(body as any)
    const data = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, result.insertId) })
    return { data }
  }, {
    body: t.Object({
      title: t.String(),
      description: t.Optional(t.String()),
      status: t.Optional(t.Union(STATUS.map(s => t.Literal(s)) as any)),
      priority: t.Optional(t.Union(PRIORITY.map(p => t.Literal(p)) as any)),
      type: t.Optional(t.Union(TASK_TYPE.map(tt => t.Literal(tt)) as any)),
      sprintId: t.Optional(t.Number()),
      storyPoints: t.Optional(t.Number()),
      dueDate: t.Optional(t.String()),
      assigneeId: t.Optional(t.Number()),
      tags: t.Optional(t.Array(t.String())),
    })
  })
  .patch('/:id', async ({ params, body, error }) => {
    const existing = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, Number(params.id)) })
    if (!existing) return error(404, { error: 'Task not found' })
    await db.update(tasks).set(body as any).where(eq(tasks.id, Number(params.id)))
    const data = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, Number(params.id)) })
    return { data }
  }, {
    body: t.Object({
      title: t.Optional(t.String()),
      description: t.Optional(t.String()),
      status: t.Optional(t.Union(STATUS.map(s => t.Literal(s)) as any)),
      priority: t.Optional(t.Union(PRIORITY.map(p => t.Literal(p)) as any)),
      type: t.Optional(t.Union(TASK_TYPE.map(tt => t.Literal(tt)) as any)),
      sprintId: t.Optional(t.Number()),
      storyPoints: t.Optional(t.Number()),
      dueDate: t.Optional(t.String()),
      assigneeId: t.Optional(t.Number()),
      aiPmNotes: t.Optional(t.String()),
      tags: t.Optional(t.Array(t.String())),
    })
  })
  .delete('/:id', async ({ params, error }) => {
    const existing = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, Number(params.id)) })
    if (!existing) return error(404, { error: 'Task not found' })
    await db.delete(tasks).where(eq(tasks.id, Number(params.id)))
    return { data: { success: true } }
  })
