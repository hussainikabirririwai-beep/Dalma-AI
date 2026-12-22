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

### 2. Architecture
- [x] Define Flutter client and backend boundary.
- [x] Define backend domain modules.
- [x] Define AI Router and provider adapter boundary.
- [x] Define synchronous and asynchronous request flows.
- [x] Confirm backend framework and implementation package layout (NestJS modular backend).
- [x] Provision the DALMA Supabase PostgreSQL project in Mumbai and apply the initial core schema; background-job strategy remains open.
- [x] Record the initial PostgreSQL/Supabase decision and migration baseline; remaining architecture trade-offs are tracked in decisions.
- [ ] Link the Vercel backend project; blocked because Vercel requires a GitHub Login Connection before it can link this repository. No deployment has been created.

### 3. Security and privacy
- [x] Define secret-handling rules.
- [x] Define authorization and resource-ownership requirements.
- [x] Define baseline requirements for uploads, logs and AI/media flows.
- [ ] Select authentication/OTP approach.
- [ ] Define data retention, export and deletion requirements.
- [x] Define environment-based configuration and server-side secret handling; production secret manager selection remains open.
- [ ] Complete threat-model review.
- [x] Enable RLS on all five initial public application tables (User, Account, Project, Character, OtpChallenge).
- [ ] Design and test ownership-aware RLS policies before allowing any Supabase client-side table access.

### 4. Engineering quality
- [x] Define linting, formatting and test strategy (ESLint, Prettier and Jest).
- [x] Add CI checks for static analysis, unit tests, Prisma validation/generation and build; latest backend CI run passed.
- [x] Add server-generated request correlation IDs via the x-request-id response header; structured JSON logging remains pending.
- [x] Add liveness and PostgreSQL readiness endpoints with safe failure responses.
- [x] Configure scheduled dependency update monitoring with Dependabot.
- [ ] Complete dependency vulnerability triage and add an enforced audit gate; initial CI install reported 7 dependency vulnerabilities (3 moderate, 4 high).
- [ ] Verify Flutter static analysis in GitHub Actions; the first full Flutter CI run is currently in progress.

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

1. Complete dependency vulnerability triage and enforce an appropriate audit gate.
2. Verify Flutter CI and fix any analysis/build issues it identifies.
3. Complete structured request-aware logging and the threat-model review.
4. Finalize OTP/authentication and privacy lifecycle decisions.
5. Link the Vercel backend project after the GitHub Login Connection prerequisite is resolved; validate the NestJS runtime adapter before any deployment.

The DALMA Supabase project is provisioned and its initial schema is applied. The RLS migration is committed under backend/prisma/migrations/ and applied to all five core public tables. The database reports RLS enabled on each of those tables and currently reports no client-facing policies for them. This is intentional: Supabase anon/authenticated clients must not access these tables directly until ownership-aware policies are designed and tested. The NestJS backend remains the intended trusted data-access boundary; database credentials and any service-role secret must remain server-side and must never be placed in Flutter or committed to GitHub. Internal Supabase schemas (including Vault and migration metadata) are managed separately; the application-table RLS audit above covers the exposed public schema. The database password/connection URI has not been placed in GitHub or deployment settings. No production provider credentials, paid generation calls or payment processing are required to complete this phase. Environment validation rejects invalid ports, wildcard CORS, malformed database/cache URLs and partial Termii configuration. Backend CI passed on the RLS migration commit. Flutter CI and Dependabot dependency update checks were triggered after the repository automation changes; their final outcomes must be checked before marking them verified.
