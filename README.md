# ThinkFood

Next.js 16 storefront + admin portal for ThinkFood (Pakistan).

## Getting Started

```bash
bun install
cp .env.example .env
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Auth + Database setup (do this before admin works)

1. Copy `.env.example` → `.env` and fill:
   - `DATABASE_URL` (Postgres)
   - `BETTER_AUTH_SECRET` (long random string)
   - `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL`
   - Optional: Google OAuth, Neon Object Storage `AWS_*` / `NEON_STORAGE_BUCKET`, admin bootstrap vars
2. Generate client + apply schema (run when ready — **not** done in the initial backend scaffolding pass):

```bash
bunx prisma generate
bunx prisma migrate dev --name init
# optional: bunx prisma db seed
```

3. Bootstrap the **only** admin (works only when `ADMIN_BOOTSTRAP_ENABLED=true` and zero `ADMIN` users exist). Turn the flag off again after the first admin is created:

```ts
// Call once from a server console / temporary script:
import { bootstrapAdminAction } from "@/actions/auth";
await bootstrapAdminAction(); // uses ADMIN_BOOTSTRAP_* env vars
```

Or sign up that email as a normal user first, then call `bootstrapAdminAction()` with matching credentials.

Public signup and Google OAuth **never** create admins (`role` is forced to `USER`).

## Architecture

| Layer | Role |
|---|---|
| `actions/*` | `"use server"`, authz, zod, revalidate |
| `repositories/*` | Prisma queries only |
| `lib/auth.ts` | Better Auth + `requireAdmin` / `requireUser` |
| `app/api/auth/[...all]` | Better Auth HTTP handler |
| `app/api/webhooks/payments` | Payment webhook stub |

Money is stored as **integer whole PKR (rupees)**. “Today” / “this month” use **Asia/Karachi**.

## Scripts

```bash
bun dev
bun run lint
bun run build
```

## Deploy

Target: **Vercel**. Set the same env vars in the project settings. Run migrations against production Postgres separately before first deploy that needs the DB.
