import Elysia from 'elysia'
import Anthropic from '@anthropic-ai/sdk'
import { db } from '../db'
import { tasks } from '../db/schema'
import { eq, ne } from 'drizzle-orm'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const MODEL = 'claude-haiku-4-5-20251001'

export const aiRoute = new Elysia({ prefix: '/ai' })
  .post('/analyze', async () => {
    const activeTasks = await db.select().from(tasks).where(ne(tasks.status, 'done'))

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `You are a PM. Analyze these tasks and return a JSON object with:
- "summary": short overview of current work status
- "recommendations": array of { taskId, suggestion } for priority or status changes
- "blockers": array of taskId that look blocked or at risk

Tasks:
${JSON.stringify(activeTasks, null, 2)}

Respond with valid JSON only.`
      }]
    })

    const text = message.content[0].type === 'text' ? message.content[0].text : ''
    const data = JSON.parse(text)
    return { data }
  })
  .post('/suggest/:taskId', async ({ params, error }) => {
    const task = await db.query.tasks.findFirst({ where: (t, { eq }) => eq(t.id, Number(params.taskId)) })
    if (!task) return error(404, { error: 'Task not found' })

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: `You are a PM. Write a concise PM note for this task. Include: context, next steps, and any risks.

Task:
${JSON.stringify(task, null, 2)}

Respond with plain text only, no markdown headers.`
      }]
    })

    const aiPmNotes = message.content[0].type === 'text' ? message.content[0].text : ''
    await db.update(tasks).set({ aiPmNotes }).where(eq(tasks.id, task.id))
    return { data: { aiPmNotes } }
  })
