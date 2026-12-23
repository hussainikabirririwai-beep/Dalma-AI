# Phase 1 — Foundation, Architecture & Security

**Status:** In progress  
**Goal:** Establish a secure, testable and maintainable foundation before building user-facing AI features.

## 1. Repository foundation

- [x] Confirm the DALMA GitHub repository and default branch.
- [x] Record the product overview, master blueprint, architecture and security baselines.
- [x] Add standard ignore/editor configuration and contribution guidance.
- [x] Configure Dependabot for backend npm, Flutter pub and GitHub Actions dependencies.
- [x] Defer unreviewed major dependency updates until compatibility review.

## 2. Architecture and infrastructure

- [x] Define Flutter Android/iOS client and NestJS backend boundaries.
- [x] Define modular backend structure and server-side AI Router/provider adapter boundary.
- [x] Define synchronous and asynchronous request flows.
- [x] Provision the DALMA Supabase PostgreSQL project in Mumbai and apply the initial core schema.
- [x] Select Supabase Queues (pgmq) as the initial durable queue. The extension is available but not installed; queue provisioning, worker runtime, scheduling, retries and dead-letter behavior remain a pre-media implementation spike.
- [x] Link the Vercel backend project to GitHub; configure NestJS, Node.js 22.x and Mumbai function region (bom1).
- [x] Deploy the backend to Vercel and verify production health and database readiness (both HTTP 200; readiness reports database: ok). The Supabase transaction-pooler prepared-statement issue was fixed, covered by unit tests, and verified against production readiness.
- [ ] Reconcile Supabase migration history with Prisma's missing `_prisma_migrations` baseline. The initial migration timestamps differ between the Supabase ledger and Prisma folder. Complete a migration-engine diff and controlled baseline before any `prisma migrate deploy`. See `docs/MIGRATION_BASELINE.md`.

## 3. Security and privacy

- [x] Define server-only secret handling and audit tracked files for committed credentials.
- [x] Define authorization, resource ownership, upload, logging and AI/media security requirements.
- [x] Add the initial engineering threat model; independent security review remains required.
- [x] Select Termii and document its API contract in `docs/OTP_PROVIDER_INTEGRATION.md`.
- [x] Implement OTP endpoint throttling, validated Termii configuration, and an atomic database-backed 60-second per-phone resend reservation.
- [x] Add mocked Termii send/verify contract tests and OTP service tests for cooldown, missing/expired challenges, provider rejection, successful consumption and replay/race rejection.
- [ ] Configure Termii credentials securely and verify real delivery, correct/incorrect/expired/replayed codes in a controlled non-production environment.
- [x] Enable RLS on all six core public tables: User, Account, Project, Character, OtpChallenge and OtpRequestThrottle.
- [x] Revoke anon/authenticated table privileges on all six core tables and tighten postgres-role default privileges for future public tables, sequences and functions.
- [ ] Complete independent threat-model/security review and required negative authorization tests.
- [ ] Approve data retention periods, export/deletion behavior and legal wording with the product owner and privacy counsel.
- [x] Implement daily protected cleanup for OTP challenges expired/consumed for at least 24 hours and OTP resend throttle rows inactive for at least 24 hours. Unit tests and production authorization check pass; the first authenticated scheduled execution remains to be observed.
- [ ] Establish a shared/distributed rate-limit store before relying on per-IP limits across multiple serverless instances; current NestJS throttler configuration is process-local.
- [ ] Design and test ownership-aware RLS policies before allowing any Supabase client-side table access. The current deliberate policy is NestJS-only database access.

## 4. Engineering quality

- [x] Configure ESLint, Prettier, Jest, Prisma validation/generation, type checking and production build in backend CI.
- [x] Add request correlation IDs through the `x-request-id` response header.
- [x] Add structured JSON logging with allowlisted metadata and redaction tests.
- [x] Add liveness and PostgreSQL readiness endpoints.
- [x] Add high/critical and production dependency audit gates. Latest reviewed CI state reported zero production advisories and zero high/critical advisories overall; three moderate advisories remained in the development-only Nest CLI toolchain at that review.
- [x] Commit Flutter Android/iOS scaffolding and verify Flutter analysis, widget tests and Android debug build in CI.
- [x] Commit `backend/package-lock.json` and use `npm ci` in CI.
- [x] Review and merge the GitHub Actions checkout/setup-node major-version updates after CI.
- [x] Review the Dependabot `class-validator` update after its lockfile was refreshed; copied the reviewed package and lockfile changes directly to `main` and verified Backend CI passed on the resulting commit.

## 5. Production operations

- [x] Verify Vercel production deployment is READY.
- [x] Verify `GET /api/v1/health` and `GET /api/v1/health/ready` return HTTP 200; database readiness reports `ok`.
- [x] Verify RLS is enabled and anon/authenticated roles have no direct table privileges on the six core tables.
- [ ] Configure and live-test Termii using non-production credentials.
- [ ] Establish backup retention, perform a restore rehearsal, and define incident-response and credential-rotation procedures.
- [ ] Complete monitoring and alerting for API errors, database health, OTP abuse and provider failures.
- [ ] Configure exact browser CORS origins only if a Flutter web/admin client is introduced. Native Android/iOS clients are not governed by browser CORS.

## Phase 1 acceptance criteria

Phase 1 is complete only when:

1. Approved architecture and technology choices are recorded.
2. Client, backend, database, queue and provider boundaries are explicit.
3. The security baseline and threat model have received review.
4. Repository conventions and automated quality checks are in place and green.
5. Minimal Flutter and backend skeletons build and test from a clean checkout.
6. No secrets are committed, and environment setup is documented.
7. Authentication, authorization, routing, metering, logging and response flows are documented and tested to the scope of Phase 1.
8. Prisma migration history is safely reconciled without reapplying existing production schema.
9. Required Phase 1 security/privacy and operational gates are either completed or explicitly accepted as launch blockers by the product owner.

## Current verified database and deployment state

The hosted Supabase database has the six core application tables. RLS is enabled on each, and PostgreSQL privilege checks confirmed anon/authenticated have no SELECT/INSERT/UPDATE/DELETE access. The database is accessed through the NestJS backend; no client-facing RLS policies are intentionally defined yet. The Vercel project has a server-side `DATABASE_URL`, and production readiness has confirmed database connectivity. No password, API key or connection string is recorded in this repository.

The Supabase migration ledger exists, but `public._prisma_migrations` does not. A read-only catalog comparison found the six tables, columns, timestamp precision, enums, indexes and foreign keys aligned with the committed Prisma schema. This is not a Prisma migration-engine diff. The initial migration timestamp in the Supabase ledger differs from the Prisma migration folder name. Do not run `prisma migrate deploy` until the exact baseline has been reconciled using a migration-compatible connection and Prisma's supported `migrate resolve --applied` operation. Follow `docs/MIGRATION_BASELINE.md`.

The OTP provider implementation and mocked contract tests exist, but live Termii delivery has not been verified because credentials and an approved Sender ID are not configured. Per-IP NestJS throttling currently uses the process-local default store; the per-phone resend reservation is database-backed and atomic across instances. A shared store is still required for globally consistent per-IP limits in a multi-instance/serverless deployment.

See `docs/PRODUCTION_STATUS.md`, `docs/SECURITY_BASELINE.md`, `docs/THREAT_MODEL.md`, `docs/DATA_LIFECYCLE_POLICY.md` and `docs/MIGRATION_BASELINE.md` for current evidence and remaining gates.


## Latest Phase 1 verification — 2026-12-23

- The Flutter client now defaults to the canonical production API base URL and supports a `DALMA_API_BASE_URL` build-time override for local development.
- Android's main manifest now explicitly declares Internet permission so release builds can reach the HTTPS API.
- Added a regression test for the default production API URL.
- Removed the unused platform-bootstrap workflow that created a separate automation branch; Android and iOS native scaffold directories are already committed on `main`.
- Added a scheduled GitHub Actions production smoke check every six hours for API liveness and database readiness. Initial run `51414448421` passed both checks.
- Flutter CI run `51414117730` is validating the client change. Static analysis and widget tests passed; Android debug build was still running at the time of this note.
