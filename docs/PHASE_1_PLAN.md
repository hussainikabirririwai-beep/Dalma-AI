# Phase 1 — Foundation, Architecture & Security

**Status:** In progress  
**Goal:** Establish a secure, testable and maintainable foundation before building user-facing AI features.

## Workstreams

### 1. Repository foundation
- [x] Confirm DALMA GitHub repository and default branch.
- [x] Add project overview and core delivery rule.
- [x] Record the master product blueprint.
- [x] Record architecture and security baselines.
- [x] Add standard ignore/editor configuration.
- [x] Add contribution and development workflow guidance.
- [x] Add Dependabot schedules for backend npm packages, Flutter pub packages and GitHub Actions.
- [x] Defer unreviewed major npm/pub updates until planned compatibility reviews.

### 2. Architecture
- [x] Define Flutter client and backend boundary.
- [x] Define backend domain modules.
- [x] Define AI Router and provider adapter boundary.
- [x] Define synchronous and asynchronous request flows.
- [x] Select Supabase Queues (pgmq) as the initial durable queue; worker runtime, scheduling, retry/dead-letter policy and extension provisioning remain a pre-media implementation spike. The hosted PostgreSQL version is 17.12 and the pgmq extension is available but not installed.
- [x] Confirm backend framework and implementation package layout (NestJS modular backend).
- [x] Provision the DALMA Supabase PostgreSQL project in Mumbai and apply the initial core schema; the initial queue technology is selected (Supabase Queues/pgmq), while worker runtime and scheduling remain open.
- [x] Record the initial PostgreSQL/Supabase decision and migration baseline; remaining architecture trade-offs are tracked in decisions.
- [ ] Reconcile the hosted Supabase migration history with Prisma's `_prisma_migrations` baseline before any `prisma migrate deploy`; do not run deployment migrations until this is verified. The live Supabase migration history is present, but its initial migration timestamp differs from the Prisma folder timestamp and needs exact reconciliation.
- [x] Link the Vercel backend project to GitHub; configure NestJS framework, Node.js 22.x and Mumbai function region (bom1). The initial deployment built successfully.

### 3. Security and privacy
- [x] Define secret-handling rules.
- [x] Audit the tracked repository tree for environment/secret files; only the placeholder `backend/.env.example` is present, with no tracked real `.env` or credential file.
- [x] Define authorization and resource-ownership requirements.
- [x] Define baseline requirements for uploads, logs and AI/media flows.
- [x] Add an initial engineering threat model in docs/THREAT_MODEL.md; independent security review remains required.
- [x] Select Termii as the phone OTP provider and document its API contract in docs/OTP_PROVIDER_INTEGRATION.md.
- [x] Add per-IP throttling to OTP request and verification endpoints, validated provider TTL/attempt/channel configuration, and a database-backed atomic 60-second per-phone resend reservation that works across API instances.
- [x] Add mocked contract tests for Termii send and verify endpoints using the provider's published API shape.
- [x] Verify expanded OTP service tests for cooldown, absent/expired challenge, provider rejection, successful consume and replay/race rejection in Backend CI run 51123663692.
- [ ] Configure Termii credentials securely and verify real delivery, correct/incorrect/expired/replayed codes in a non-production environment.
- [x] Draft data retention, export and deletion requirements in docs/DATA_LIFECYCLE_POLICY.md; exact retention periods and legal wording remain subject to product-owner approval and privacy counsel review.
- [x] Define environment-based configuration and server-side secret handling; production secret manager selection remains open.
- [ ] Complete professional threat-model review and implement required negative authorization tests.
- [x] Enable RLS on all six initial public application tables (User, Account, Project, Character, OtpChallenge, OtpRequestThrottle).
- [x] Revoke anon/authenticated table privileges on all six core tables and tighten postgres-role default privileges for future public tables, sequences and functions; verified with PostgreSQL privilege checks.
- [ ] Design and test ownership-aware RLS policies before allowing any Supabase client-side table access.

### 4. Engineering quality
- [x] Define linting, formatting and test strategy (ESLint, Prettier and Jest).
- [x] Add CI checks for static analysis, unit tests, Prisma validation/generation and build; Backend CI run 51126199494 passed all steps on main at commit 3330dd1c, including production dependency audit, Prisma validation/generation, type check, lint, unit tests and production build.
- [x] Add server-generated request correlation IDs via the x-request-id response header.
- [x] Add newline-delimited structured JSON logging with allowlisted request metadata, protected reserved fields, and static message labels; logger redaction tests passed in Backend CI run 51126199494.
- [x] Add liveness and PostgreSQL readiness endpoints with safe failure responses.
- [x] Configure scheduled dependency update monitoring with Dependabot.
- [x] Triage dependency advisories and add a high/critical npm audit gate. Prisma was updated to 6.19.3 with reviewed transitive overrides for deepmerge-ts 8.0.2 and effect 3.22.1. CI now reports zero production advisories and zero high/critical advisories overall; three moderate findings remain in the Nest CLI development toolchain.
- [x] Commit native Android and iOS platform scaffolding to main through reviewed PR #13; its Flutter analysis, widget tests and Android debug build passed on the PR branch.
- [x] Verify post-merge Flutter CI on main after the checkout-action update (run 51125234077): static analysis, widget tests, native scaffolding and Android debug build all passed.
- [x] Add `backend/package-lock.json` and switch Backend CI to `npm ci`; PR #14 merged after the lockfile CI passed.
- [x] Review and merge Dependabot `actions/checkout@v7` (PR #2) and `actions/setup-node@v7` (PR #1) after their CI compatibility checks passed.
- [ ] Review the remaining `class-validator` PR #10 after it is refreshed against the committed lockfile; do not merge it while its lockfile is stale.

## Acceptance criteria

Phase 1 is complete only when:
1. The approved architecture and technology choices are recorded.
2. Client, backend, database, queue and provider boundaries are explicit.
3. The security baseline and threat model have been reviewed.
4. Repository conventions and automated quality checks are in place.
5. A minimal Flutter and backend skeleton can be built and tested from a clean checkout.
6. No secrets are committed, and environment setup is documented.
7. The team can explain how a request is authenticated, authorized, routed, metered, logged and returned.

## Next implementation sequence

1. Flutter CI on main is green (run 51125234077) after the GitHub Actions checkout update; native platform scaffolding is committed and verified.
2. Backend CI and its production/high-critical dependency audit gates are green; continue the remaining security and privacy verification work.
3. Review the three moderate development-only Nest CLI advisories and remaining Dependabot PRs without unreviewed major upgrades.
4. Complete ownership/authorization negative tests and obtain product-owner/legal approval for the data lifecycle draft.
5. Configure and live-test Termii in a non-production environment.
6. Vercel is linked and the NestJS health endpoint is live; configure the exact Supabase transaction-pooler connection and verify readiness before enabling database-backed routes.

The DALMA Supabase project is provisioned and its initial schema is applied. RLS is enabled on all six core public tables. Migrations 20261222172529_revoke_public_client_access_core_tables, 20261222172813_create_otp_request_throttle and 20261222173242_align_otp_throttle_timestamp_precision are committed and applied: anon/authenticated table privileges are revoked for all six tables, and postgres-role default privileges for future public tables, sequences and functions are tightened. The OTP throttle timestamp precision was verified at PostgreSQL precision 3 to match Prisma's DateTime mapping. PostgreSQL privilege checks confirmed the client roles have no SELECT/INSERT/UPDATE/DELETE access. No client-facing policies are intentionally defined until ownership-aware policies are designed and tested. The NestJS backend remains the intended trusted data-access boundary; database credentials and any service-role secret must remain server-side and must never be placed in Flutter or committed to GitHub. Data lifecycle/export/deletion requirements are drafted in docs/DATA_LIFECYCLE_POLICY.md; proposed retention periods and legal wording still need product-owner and privacy counsel approval. Internal Supabase schemas (including Vault and migration metadata) are managed separately; the application-table RLS audit above covers the exposed public schema. The database password/connection URI has not been placed in GitHub or deployment settings. The hosted database currently has Supabase migration history but no Prisma `_prisma_migrations` table. A read-only catalog comparison confirmed the six application tables, columns, timestamp precision, enums, indexes and foreign keys match the committed Prisma schema; a Prisma migration-engine diff and secure `migrate resolve` baseline step remain outstanding. See docs/MIGRATION_BASELINE.md. Do not run Prisma deployment migrations before that step. The Vercel backend has a successful production build and a verified `GET /api/v1/health` response (HTTP 200). `GET /api/v1/health/ready` correctly returns HTTP 503 with `database:not_configured` because no `DATABASE_URL` is configured. The Vercel project has no environment variables yet. Do not add a guessed Supabase pooler hostname or deploy DB credentials until the exact transaction-pooler host and a server-only application DB credential are available. No production provider credentials, paid generation calls or payment processing are required to complete this phase. Environment validation rejects invalid ports, wildcard CORS, malformed database/cache URLs, partial Termii configuration and unsupported OTP settings. The initial threat model records trust boundaries, abuse scenarios and required controls, but it is not an independent security assessment. Structured JSON logging and safe request completion metadata are implemented; Backend CI run 51126199494 passed the production dependency audit, high/critical audit gate, Prisma validation/generation, type check, lint, unit tests and build on main commit 3330dd1c. PR #14 then verified the committed lockfile with `npm ci` and passed the same complete backend CI suite (run 51124759786). The audit reports zero production advisories and zero high/critical advisories overall; three moderate advisories remain in the development-only Nest CLI toolchain and require a compatible future upgrade. The expanded OTP service tests and atomic cooldown change passed Backend CI run 51123663692. Structured logger allowlist and redaction tests passed Backend CI run 51126199494. Flutter native Android and iOS scaffolding has been merged to main through PR #13; post-merge Flutter CI run 51125234077 passed static analysis, widget tests, native scaffolding and Android debug build. Supabase security advisor still reports informational RLS-enabled/no-policy notices for the protected tables; these are expected while client roles have no table grants and the app uses NestJS as its trusted boundary. GitHub Actions major-version updates were merged after CI review (PRs #1 and #2); the class-validator PR remains open pending a lockfile refresh.
