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
- Axios client with auth header (`src/lib/api.ts`)
- Tailwind CSS v4 + shadcn/ui (Radix, Nova preset) — all components in `src/ui`
- `@/` import alias → `src/`

## UI components

Every component lives in `src/ui/` (63 of them, small to big) and is imported as `@/ui/<name>`:

```tsx
import { Button } from '@/ui/button'
```

See them all with examples at **http://localhost:5173/components**.

Add a new shadcn component (it lands in `src/ui/` automatically):

```bash
npx shadcn@latest add <name>
```

## Structure

```
src/app/         router + providers
src/ui/          all UI components (shadcn) — @/ui/<name>
src/hooks/       shared hooks
src/lib/         api client, utils
src/pages/       route pages (components showcase, NotFoundPage)
src/layouts/     page layouts
src/features/    feature modules (students, fees, attendance, …)
```
