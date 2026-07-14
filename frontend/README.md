# TaskFlow — Frontend

Next.js 14 (App Router) + TypeScript frontend for the Project & Team Task Management Platform.
Built to match the approved mockups and consume the backend described in `API_DOCUMENTATION.md`.

## Stack

- **Next.js 14** (App Router)
- **TypeScript** (strict mode)
- **Tailwind CSS** — design tokens (colors, fonts) configured in `tailwind.config.ts` to match the mockups
- **Zod** + **react-hook-form** for form validation
- Plain `fetch`-based API client (no external HTTP library) with httpOnly cookie support

## Getting started

```bash
npm install
cp .env.example .env.local
# edit .env.local if your backend isn't running on http://localhost:4000
npm run dev
```

Visit `http://localhost:3000`. You'll be redirected to `/login`. Register the first account to
become an Admin (per the backend's rule: first user ever registered = admin).

### Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API, e.g. `http://localhost:4000/api` |

### Requirements

- Node.js 18.18+ (Next.js 14 requirement)
- The backend running and reachable at `NEXT_PUBLIC_API_URL`, with CORS configured to allow
  credentials from `http://localhost:3000`

## Project structure

See the folder tree below — routes mirror the backend's REST structure directly:

```
app/
├── (auth)/              Login, Register, Forgot/Reset Password (split-panel layout)
├── (app)/                Dashboard, Profile, Users (admin), Projects, nested Tasks (sidebar shell)
├── forbidden/            403
└── not-found.tsx         404 (Next.js convention)

components/
├── ui/                   Button, Input, Select, Chip, Avatar, Card...
├── layout/                Sidebar, Topbar, AppShell (auth guard + role guard)
├── projects/              ProjectCard, ProjectForm (shared by Create/Edit)
└── tasks/                  TaskForm (shared by Create/Edit)

lib/
├── api/                  One file per resource: auth, users, projects, tasks
└── validations/          Zod schemas, mirrored to the backend's validation rules

hooks/useAuth.tsx          Auth context: current user, login/register/logout, silent refresh
middleware.ts               Edge-level redirect based on the presence of the access_token cookie
types/index.ts               TypeScript types mirrored from API_DOCUMENTATION.md
```

## Auth model

- On login/register, the backend sets httpOnly `access_token` / `refresh_token` cookies **and**
  returns an `accessToken` in the JSON body.
- The frontend keeps that `accessToken` in memory (`useAuth`) and also sends cookies automatically
  (`credentials: 'include'` on every request), so it works whether the backend checks the cookie
  or the `Authorization: Bearer` header.
- On page load, `AuthProvider` silently calls `POST /auth/refresh` to restore the session from the
  refresh cookie.
- `middleware.ts` does a cheap, edge-level check (cookie presence only) to redirect unauthenticated
  users away from protected routes and authenticated users away from auth pages. **Role-based
  authorization is not done here** — it's enforced in `RequireRole` (client-side UI gating) and,
  authoritatively, by the API itself via 403 responses.

## What's stubbed vs. wired

- **Wired to the API**: register, login, logout, refresh, all Users CRUD, all Projects CRUD +
  members, all Tasks CRUD + status update + comments.
- **Stubbed (no matching endpoint in `API_DOCUMENTATION.md`)**: the Forgot Password / Reset
  Password screens simulate a request — wire them to your password-reset endpoints once added on
  the backend (see the `NOTE:` comments in those two page files).
- Dashboard KPIs are derived from the projects/users list responses on the client rather than a
  dedicated summary endpoint — swap in a real aggregation endpoint if you add one.

## Notes on this build

- Every list view (`Users`, `Projects`, `Tasks`) implements the API's pagination, search, and
  filter query params directly.
- Role-based UI: Admin-only pages (`/users/*`) and PM/Admin-only actions (create project, create
  task, edit project, edit task) are gated with `RequireRole` / inline role checks, matching the
  rules in `API_DOCUMENTATION.md` section 7.
- The Task Board and Task List views share the same filtered task data and just render it
  differently (Kanban columns vs. sortable table).
- `npx tsc --noEmit` and `npm run build` both pass cleanly on this codebase.
