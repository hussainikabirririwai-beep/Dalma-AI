# DALMA Production Verification

**Last verified:** 2026-12-23  
**Scope:** Read-only production checks and repository review. No production schema changes were made during this verification.

## Latest production smoke check — 2026-12-23

- Latest `main` deployment `dpl_8JzYM21q5VznsNsDVoQBVCWsjLSH` is `READY`, built from commit `b07379d95cd99b959f1daa0664a52537652ddeb9`, and is aliased to `dalma-backend.vercel.app`.
- `GET /api/v1/health`: HTTP 200.
- `GET /api/v1/health/ready`: HTTP 200; database check `ok`.
- Unauthenticated `GET /api/v1/maintenance/cleanup`: HTTP 401 `MAINTENANCE_UNAUTHORIZED`, confirming the cleanup endpoint remains protected. No cleanup operation was triggered.
- Supabase project status is `ACTIVE_HEALTHY`; current Supabase security, performance and health checks report no warning-or-higher findings.
- No Vercel production runtime error/fatal logs were returned for the checked 30-minute window ending 2026-12-23 18:46 UTC. The Vercel Hobby plan retains only one hour of runtime logs; this is a bounded observation, not a guarantee of error-free operation.

## GitHub

- Repository: `hussainikabirririwai-beep/Dalma-AI`
- Default branch: `main`
- Backend hardening commit: `24c061db0e1cf582a5ed84fcecc66f34bd11a460`
- Backend CI for the hardened runtime commit passed.
- Backend build runs Prisma Client generation followed by the NestJS build; it does not run production database migrations.
- Dependency update commit `cf4fbb7c7874d7bd5470fc189cd84471b0c09c99` upgraded `class-validator` to `0.15.1`; Backend CI run `51400202250` passed on that exact `main` commit.
- The manual Prisma baseline workflow is guarded by explicit staging-rehearsal, verified-backup and production-schema-review confirmations, and runs only from `main`. Its history-recording step checks existing Prisma records before resolving missing entries, so a safely completed partial attempt can be resumed. The workflow has not been run against production.

## Vercel

- Project: `dalma-backend`
- Root directory: `backend`
- Framework: NestJS
- Node.js: `22.x`
- Function region: `bom1` (Mumbai)
- Production domain: `https://dalma-backend.vercel.app`
- Latest inspected production deployment: `dpl_9BkBeeyWkEv3HmFCMP9dZmFZM8Xv` — `READY`
- Production health: `GET /api/v1/health` returned HTTP 200.
- Production readiness: `GET /api/v1/health/ready` returned HTTP 200 with `database: ok` after the transaction-pooler fix.
- The transaction-pooler fix deployment `dpl_GFGh8sndEy9tN6BVvKhahpaJjNLs` and the follow-up tested deployment both reached `READY`.
- Supabase logs identified PostgreSQL `42P05` (duplicate prepared statement) on the transaction pooler. The backend now automatically adds Prisma's `pgbouncer=true` and `connection_limit=1` when `DATABASE_URL` uses port `6543`; no database password was read or changed for this fix.
- Post-fix verification: production readiness returned HTTP 200 with `database: ok`, and no new `42P05` events were found in the checked Supabase log window.
- Backend CI run `51402337590` passed on commit `7d9b5040f37ceeff3ee21fac8263a2da55c3f0fd`, including typecheck, lint, unit tests and build.
- A daily Vercel Cron at 03:00 UTC now calls the protected `/api/v1/maintenance/cleanup` endpoint. A production-only sensitive `CRON_SECRET` is configured in Vercel. The endpoint deletes OTP challenges expired or consumed for at least 24 hours and OTP resend throttle rows inactive for at least 24 hours. Production unauthenticated request was verified to return HTTP 401; no cleanup was executed during this verification.
- An active Vercel WAF rule named `DALMA OTP abuse rate limit` matches `/api/v1/auth/otp/request` and `/api/v1/auth/otp/verify`, with a fixed-window limit of 30 requests per 60 seconds per source IP and a rate-limit response after the threshold. The active rule was read back from Vercel and reports `valid: true`. WAF counters are regional; this is edge defense in depth, not a globally consistent application-level store.
- Vercel WAF rate limiting is available on Hobby; the plan includes 1,000,000 allowed rate-limited requests, with usage-based pricing beyond the included allowance.
- A server-side `DATABASE_URL` is configured. Secret values are intentionally not recorded here.

The Termii credentials are not configured, so real phone delivery has not been verified. The OTP routes now have an active Vercel WAF edge limit of 30 requests per 60 seconds per source IP; WAF counters are regional. The NestJS throttler still uses its process-local default storage, while the per-phone 60-second resend reservation is database-backed and atomic. A globally consistent shared application-level rate-limit store remains a security gate. Exact browser CORS origins should be set only if a Flutter web/admin client is introduced; native Android/iOS clients are not subject to browser CORS enforcement.

## Supabase

- Project: `DALMA`
- Region: `ap-south-1` (Mumbai)
- PostgreSQL: `17.12`
- Six core public tables exist: `User`, `Account`, `Project`, `Character`, `OtpChallenge`, `OtpRequestThrottle`.
- RLS is enabled on all six tables.
- `anon` and `authenticated` do not have SELECT privileges on those tables.
- `service_role` has the expected server-side SELECT privilege; privileged credentials must never enter Flutter or source control.
- The database connection was verified from the production readiness endpoint.

## Remaining Phase 1 gates

1. **Prisma baseline:** Supabase migration history exists, but `public._prisma_migrations` does not. The initial migration version in Supabase's ledger differs from the Prisma folder timestamp. Complete a Prisma migration-engine diff and a controlled `migrate resolve --applied` baseline using a migration-compatible direct/session connection. Do not run `prisma migrate deploy` before this is done.
2. **OTP live test:** configure Termii credentials in Vercel's secret settings and verify delivery, correct/incorrect code, expiry and replay behavior in a non-production test.
3. **Distributed throttling:** the OTP endpoints have an active Vercel WAF edge limit (30 requests/60 seconds per source IP), but regional counters and process-local NestJS storage do not provide globally consistent application-level enforcement. Add and verify a shared application-level store.
4. **Security review:** complete negative authorization tests and an independent threat-model review before launch.
5. **Data lifecycle:** obtain approval for retention periods, export/deletion behavior and legal wording.
6. **Operations:** establish backup retention, restore rehearsal, error monitoring and incident-response procedures.
7. **Browser CORS:** configure exact production origins only if a Flutter web/admin client is deployed.

## Safety note

This document intentionally contains no passwords, API keys, tokens or full connection strings. A green health check proves the API can reach PostgreSQL; it does not prove migration history, OTP delivery, distributed rate limiting, backups, authorization coverage or launch readiness are complete.

## Follow-up verification — 2026-12-23 18:45 UTC

- The latest inspected Vercel production deployment was built from `main` commit `90bcc823218dc8f677d69d17a513565ade496df0` and reported `READY`.
- A fresh request to the canonical production `/api/v1/health` endpoint returned HTTP 200.
- A fresh request to the canonical production `/api/v1/health/ready` endpoint returned HTTP 200 with `database: ok`.
- Supabase project `DALMA` remained `ACTIVE_HEALTHY`; security, performance and health checks completed with no warning-or-higher findings.
- The six core public tables were present with RLS enabled. The current table listing reported zero rows in each table; this is a point-in-time observation, not a backup or restore test.
- The encrypted manual backup workflow exists at `.github/workflows/database-backup.yml`. No workflow run was found for the current `main` commit, so no database dump, encrypted artifact, checksum verification or restore rehearsal is claimed. Production backup/restore remains an open gate.


## Follow-up verification — 2026-12-23 18:46 UTC

- Re-read the production deployment by its canonical domain. Vercel reports deployment `dpl_8JzYM21q5VznsNsDVoQBVCWsjLSH` as `READY`, target `production`, source branch `main`, and source commit `b07379d95cd99b959f1daa0664a52537652ddeb9`.
- The production deployment aliases include `dalma-backend.vercel.app`; region remains `bom1` (Mumbai).
- A production runtime-log query for `error` and `fatal` levels over the latest 30 minutes returned no matching logs. The previous two-hour query was rejected because Hobby runtime-log retention is limited to one hour; no conclusion is drawn about older logs.
- The latest `main` commit is documentation-only. No Backend CI run was returned for that commit; the last verified Backend CI success remains run `51402337590` on commit `7d9b5040f37ceeff3ee21fac8263a2da55c3f0fd`.


## Follow-up verification — 2026-12-23 18:52 UTC

- Direct-to-main security commit 93756af6155de348f7bad3b9a1b268c43fab5f21 adds Cache-Control: no-store to both OTP request and verification responses, with controller metadata tests.
- Backend CI run 51411327718 passed on that exact commit. The run completed dependency audits, Prisma schema validation and generation, TypeScript typecheck, lint, unit tests and NestJS build.
- Vercel production deployment dpl_B4cmPD9SToffWDKJnCmLtc8T33gv, built from the same main commit, reached READY and is aliased to dalma-backend.vercel.app.
- Fresh canonical production checks: GET /api/v1/health returned HTTP 200; GET /api/v1/health/ready returned HTTP 200 with database: ok.
- No production runtime error/fatal logs were returned for the checked 15-minute window ending 2026-12-23 18:51 UTC. This is a bounded observation only.
- The OTP POST endpoints were not invoked during this smoke check, to avoid sending a real SMS or attempting account verification. Their no-store response metadata is covered by the passing automated tests.


## Follow-up verification — 2026-12-23 19:06 UTC

- Main commit `b37b37b39f6d1bdbd5955f80b12fd6f9c5b53a87` adds a scheduled GitHub Actions production smoke check every six hours.
- Production smoke run `51414448421` completed successfully. Both the liveness endpoint and database readiness endpoint passed; readiness reported database `ok`.
- Flutter client commit `f5bde67911228cdaaf4d6a12c078b9502f956229` sets the production API URL as the installed-app default, retains a build-time override for local development, adds Android Internet permission, and includes an API URL regression test.
- Flutter CI run `51414117730`: dependency installation, static analysis, widget tests and native-platform scaffold check passed; Android debug build remained in progress at this verification point.
