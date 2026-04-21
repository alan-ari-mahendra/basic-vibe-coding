import Elysia, { t } from 'elysia'
import { db } from '../db'
import { users } from '../db/schema'

export const usersRoute = new Elysia({ prefix: '/users' })
  .get('/', async () => {
    const data = await db.select().from(users)
    return { data }
  })
  .post('/', async ({ body }) => {
    const [result] = await db.insert(users).values(body)
    const data = await db.query.users.findFirst({ where: (u, { eq }) => eq(u.id, result.insertId) })
    return { data }
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String({ format: 'email' }),
    })
  })
