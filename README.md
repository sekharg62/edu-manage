# edu-manage

School administration & teacher web app — React 19 + Vite + TypeScript.

## Setup

```bash
npm install
cp .env.example .env
npm run dev            # http://localhost:5173
```

Run `edu-backend` on port 3000 — Vite proxies `/api` to it in development.

## Stack

- React Router (`src/app/router.tsx`)
- TanStack Query (`src/app/providers.tsx`)
- Axios `apiClient` + services (`src/services`), JWT auth (`src/features/auth`)
- Tailwind CSS v4 + shadcn/ui (Radix, Nova preset) — all components in `src/ui`
- `@/` import alias → `src/`

## UI components

Every component lives in `src/ui/` and is imported as `@/ui/<name>`. Only the components the app uses are kept:

```tsx
import { Button } from '@/ui/button'
```

Add a new shadcn component (it lands in `src/ui/` automatically):

```bash
npx shadcn@latest add <name>
```

## API calls

```ts
import { apiClient, userService, getErrorMessage } from '@/services'

const users = await userService.list({ page: 1, role: 'TEACHER' })
const me = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME)
```

To add a service, create `src/services/<name>.service.ts` using `apiClient` and export it from `src/services/index.ts`. Every call throws `ApiError` (`status`, `message`, `messages`).

## Auth

Login / register store the JWT in localStorage (`STORAGE_KEYS.ACCESS_TOKEN`); `apiClient` sends it as `Authorization: Bearer`. Any 401 on a signed-in request logs the user out. Routes: `/login`, `/register` (signed-out only), `/manage` (signed-in only).

## Structure

```
src/app/         router + providers
src/constants/   storage keys, roles, routes, API endpoints, validation rules
src/services/    apiClient (get/post/put/patch/delete) + auth, school, user services
src/types/       API request/response types
src/features/    feature modules: auth (AuthProvider, useAuth, useIsAdmin, guards), academics (React Query hooks,
                 setup panels, pickers), classes, students, teachers, timetable (TimetableGrid)
src/ui/          all UI components (shadcn) — @/ui/<name>
src/hooks/       shared hooks
src/lib/         token storage, utils
src/pages/       route pages (login, register, manage/*, NotFoundPage); manage pages load on first open
src/layouts/     page layouts
```
