# Project: AI PM Task Management API

Backend REST API untuk Kanban task management dengan AI sebagai PM.

## Tech Stack

- **Runtime**: Bun
- **Framework**: ElysiaJS
- **ORM**: Drizzle
- **Database**: MySQL

---

## Database Schema

3 tabel utama:

**tasks** — task utama dengan kolom: id, title, description, status, priority, type, sprint, story_points, due_date, assignee_id, ai_pm_notes, tags (JSON), created_at, updated_at

**users** — data user/assignee: id, name, email, created_at

**sprints** — sprint management: id, name, status (active/completed/planned), start_date, end_date

Status enum: `backlog | todo | in_progress | review | done | blocked`

Priority enum: `critical | high | medium | low`

---

## API Endpoints

### Tasks
- `GET /tasks` — list semua tasks, support query filter: status, priority, sprint, assignee
- `GET /tasks/:id` — detail task
- `POST /tasks` — buat task baru
- `PATCH /tasks/:id` — update task (termasuk pindah kolom kanban)
- `DELETE /tasks/:id` — hapus task

### Users
- `GET /users` — list users
- `POST /users` — buat user

### Sprints
- `GET /sprints` — list sprints
- `POST /sprints` — buat sprint
- `PATCH /sprints/:id` — update sprint

### AI PM
- `POST /ai/analyze` — terima list tasks, kembalikan analisis + rekomendasi prioritas dari AI
- `POST /ai/suggest/:taskId` — generate AI PM notes untuk 1 task spesifik

---

## Project Structure

```
src/
  index.ts          # entry point, setup Elysia
  db/
    schema.ts       # Drizzle schema definitions
    index.ts        # DB connection
    migrate.ts      # migration runner
  routes/
    tasks.ts
    users.ts
    sprints.ts
    ai.ts
  types.ts          # shared types & enums
drizzle/            # migration files
drizzle.config.ts
.env
```

---

## Setup & Config

- `.env` berisi `DATABASE_URL` untuk MySQL connection
- `drizzle.config.ts` pointing ke `src/db/schema.ts`
- Entry point listen di port `3000`
- Gunakan Elysia's built-in validation (TypeBox) untuk request body

---

## AI PM Feature

- Gunakan Anthropic SDK (`@anthropic-ai/sdk`)
- Model: `claude-haiku-4-5-20251001` (murah, cepat)
- Endpoint `/ai/analyze` kirim semua task aktif ke Claude, minta output berupa JSON rekomendasi prioritas
- Endpoint `/ai/suggest/:taskId` kirim context 1 task, minta Claude tulis `ai_pm_notes`
- Simpan hasil ke field `ai_pm_notes` di tabel tasks

---

## Notes

- Tidak perlu auth untuk MVP
- Tidak perlu pagination untuk MVP
- Response format konsisten: `{ data, error }`
