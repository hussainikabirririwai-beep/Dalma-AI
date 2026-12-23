# DALMA Backend — Vercel Deployment Baseline

## Vercel project

- Project: `dalma-backend`
- Git repository: `hussainikabirririwai-beep/Dalma-AI`
- Root directory: `backend`
- Framework preset: NestJS
- Node.js runtime target: 22.x
- Function region: Mumbai (`bom1`)
- Production API base: `https://dalma-backend.vercel.app/api/v1`

The first deployment completed successfully. The NestJS runtime was verified through the Vercel deployment fetcher:

- `GET /api/v1/health` → HTTP 200 with `{"status":"ok","service":"dalma-backend"}`
- `GET /api/v1/health/ready` → HTTP 503 with `database:not_configured`

The readiness response is intentional until a real server-only database connection is configured. A successful build or liveness response does not mean the database-backed API is ready.

## Build requirements

Vercel installs dependencies from `backend/package-lock.json` and runs `npm run build`. The build script explicitly runs `prisma generate` before `nest build`; this avoids relying on dependency lifecycle scripts being executed by the package manager. The Node engine is pinned to `22.x` so the runtime does not drift to a future major merely because the package declared `>=20`.

## Supabase runtime connection

DALMA runs as a serverless NestJS API. Use the Supabase shared transaction pooler for runtime access, not an unverified host assembled from the region. Supabase assigns a pooler cluster index, and that host must be copied exactly from the project's Connect dialog.

Required runtime secret:

- `DATABASE_URL`: transaction-pooler connection string, port `6543`, custom role username in the form `<role>.<project-ref>`, with Prisma transaction-pooler options such as `pgbouncer=true&connection_limit=1`.

Use a least-privilege backend-only database role with only the access the NestJS server needs. Never place a database password or privileged role credential in Flutter, public variables, GitHub, source files, issue comments or logs. Do not use a guessed pooler hostname. Do not expose the database password in chat.

## Migration safety

The hosted Supabase database has five recorded Supabase migrations and six public application tables. The repository's first Prisma migration directory is named `20261222150000_dalma_initial_core_schema`, while hosted Supabase records `20261222162940_dalma_initial_core_schema`. The hosted database does not have Prisma's `_prisma_migrations` table.

The catalog comparison documented in `docs/MIGRATION_BASELINE.md` is read-only. It is not the Prisma migration-engine diff or an authorization to baseline. Reconcile the timestamp/name mismatch, compare every migration with the live catalog, and verify the database using a secure direct/session connection before using `prisma migrate resolve --applied`. Do not run `prisma migrate deploy` before this process is complete.

## Operational checklist

- [x] GitHub repository linked to Vercel.
- [x] NestJS build completed.
- [x] Mumbai function region configured.
- [x] Liveness endpoint verified.
- [x] Readiness endpoint verified to fail closed while the database is not configured.
- [ ] Set the exact Supabase runtime connection string as an encrypted Vercel environment variable.
- [ ] Verify database readiness against the hosted project.
- [ ] Reconcile Prisma migration history safely.
- [ ] Configure Termii credentials in non-production and verify OTP send/verify flows.
- [ ] Add approved production CORS origins when the web/admin client domain exists.
