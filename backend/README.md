# Backend API — Project & Team Task Management Platform

Express + TypeScript + PostgreSQL (via Prisma) implementation of the REST API described
in the project instructions: auth, user management, project management, and task
management, with role-based access control for `admin`, `project_manager`, and
`team_member`.

## Stack

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- JWT access + refresh tokens (httpOnly cookies, with Bearer-header fallback)
- Zod for request validation
- bcryptjs for password hashing
- helmet, cors, express-rate-limit for baseline security

## Setup

```bash
cd backend
cp .env.example .env      # then fill in DATABASE_URL and JWT secrets
npm install
npx prisma migrate dev --name init   # creates tables from prisma/schema.prisma
npm run seed               # optional: creates admin/pm/member demo users
npm run dev                 # starts the API on http://localhost:4000
```

Demo accounts created by `npm run seed` (password for all: `Password123!`):

| Role | Email |
|---|---|
| Admin | admin@example.com |
| Project Manager | pm@example.com |
| Team Member | member@example.com |

## Auth model

- `POST /api/auth/register` — first user to register becomes `admin` automatically
  (bootstrap); everyone after defaults to `team_member`. An Admin can later change
  a user's role via `PUT /api/users/:id`.
- Access token: short-lived JWT (default 15m), returned in the JSON body **and** set
  as an httpOnly cookie (`access_token`).
- Refresh token: longer-lived JWT (default 7d), stored hashed in the `refresh_tokens`
  table so it can be revoked; set as an httpOnly cookie (`refresh_token`) and rotated
  on every `/api/auth/refresh` call.
- `authenticate` middleware reads the access token from the `Authorization: Bearer`
  header or the cookie — so the API works equally well from a browser (cookies) or
  Postman/mobile client (bearer header).

## Endpoints implemented

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

**Users** (Admin only)
- `GET /api/users` — paginated, filter by `search`, `role`, `isActive`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id` — soft delete (sets `is_active = false`)

**Projects** (role-scoped: Admin sees all, PM sees owned + member projects, Team Member sees only projects they're a member of)
- `GET /api/projects` — paginated, filter by `status`, `search`
- `GET /api/projects/:id` — includes computed `progress` (% tasks done)
- `POST /api/projects` — PM/Admin
- `PUT /api/projects/:id` — owning PM/Admin
- `DELETE /api/projects/:id` — soft delete, owning PM/Admin
- `POST /api/projects/:id/members` — owning PM/Admin
- `DELETE /api/projects/:id/members/:userId` — owning PM/Admin

**Tasks**
- `GET /api/projects/:id/tasks` — paginated, filter/sort by `status`, `priority`, `assigneeId`, `sortBy`, `sortOrder`
- `GET /api/tasks/:id`
- `POST /api/tasks` — PM (owning project)/Admin
- `PUT /api/tasks/:id` — full edit, PM (owning project)/Admin
- `PATCH /api/tasks/:id/status` — the assigned Team Member (own task only), or PM/Admin
- `DELETE /api/tasks/:id` — soft delete, PM (owning project)/Admin
- `GET /api/tasks/:id/comments` / `POST /api/tasks/:id/comments` — optional enhancement, any user with view access

All list endpoints return `{ data, pagination: { page, limit, total, totalPages } }`.
All errors return `{ statusCode, errorCode, message, details? }` via the shared
`ApiError` class and global error handler.

## Notes / assumptions

- Soft deletes are used for users (`is_active`), projects, and tasks (`is_deleted`)
  per the suggested schema.
- A Project Manager automatically owns any project they create; only an Admin can
  assign a different manager or reassign ownership.
- `npx prisma generate` requires network access to Prisma's engine binary CDN —
  run it once locally (or in CI) before `npm run dev` / `npm run build`.
