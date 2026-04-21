import { Elysia } from 'elysia'
import { tasksRoute } from './routes/tasks'
import { usersRoute } from './routes/users'
import { sprintsRoute } from './routes/sprints'
import { aiRoute } from './routes/ai'

const app = new Elysia()
  .use(tasksRoute)
  .use(usersRoute)
  .use(sprintsRoute)
  .use(aiRoute)
  .listen(3000)

console.log(`Server running at http://localhost:${app.server?.port}`)
