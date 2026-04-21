import Elysia, { t } from 'elysia'
import { db } from '../db'
import { sprints } from '../db/schema'
import { eq } from 'drizzle-orm'
import { SPRINT_STATUS } from '../types'

export const sprintsRoute = new Elysia({ prefix: '/sprints' })
  .get('/', async () => {
    const data = await db.select().from(sprints)
    return { data }
  })
  .post('/', async ({ body }) => {
    const [result] = await db.insert(sprints).values(body)
    const data = await db.query.sprints.findFirst({ where: (s, { eq }) => eq(s.id, result.insertId) })
    return { data }
  }, {
    body: t.Object({
      name: t.String(),
      status: t.Optional(t.Union(SPRINT_STATUS.map(s => t.Literal(s)) as any)),
      startDate: t.Optional(t.String()),
      endDate: t.Optional(t.String()),
    })
  })
  .patch('/:id', async ({ params, body }) => {
    await db.update(sprints).set(body).where(eq(sprints.id, Number(params.id)))
    const data = await db.query.sprints.findFirst({ where: (s, { eq }) => eq(s.id, Number(params.id)) })
    return { data }
  }, {
    body: t.Object({
      name: t.Optional(t.String()),
      status: t.Optional(t.Union(SPRINT_STATUS.map(s => t.Literal(s)) as any)),
      startDate: t.Optional(t.String()),
      endDate: t.Optional(t.String()),
    })
  })
