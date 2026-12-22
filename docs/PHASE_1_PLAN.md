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
- [x] Confirm backend framework and implementation package layout (NestJS modular backend).
- [x] Provision the DALMA Supabase PostgreSQL project in Mumbai and apply the initial core schema; background-job strategy remains open.
- [x] Record the initial PostgreSQL/Supabase decision and migration baseline; remaining architecture trade-offs are tracked in decisions.
- [ ] Link the Vercel backend project; blocked because Vercel requires a GitHub Login Connection before it can link this repository. No deployment has been created.

### 3. Security and privacy
- [x] Define secret-handling rules.
- [x] Define authorization and resource-ownership requirements.
- [x] Define baseline requirements for uploads, logs and AI/media flows.
- [x] Add an initial engineering threat model in docs/THREAT_MODEL.md; independent security review remains required.
- [x] Select Termii as the phone OTP provider and document its API contract in docs/OTP_PROVIDER_INTEGRATION.md.
- [x] Add per-IP throttling to OTP request and verification endpoints, phone resend cooldown and validated provider TTL/attempt/channel configuration.
- [x] Add mocked contract tests for Termii send and verify endpoints using the provider's published API shape.
- [ ] Configure Termii credentials securely and verify real delivery, correct/incorrect/expired/replayed codes in a non-production environment.
- [ ] Define data retention, export and deletion requirements.
- [x] Define environment-based configuration and server-side secret handling; production secret manager selection remains open.
- [ ] Complete professional threat-model review and implement required negative authorization tests.
- [x] Enable RLS on all five initial public application tables (User, Account, Project, Character, OtpChallenge).
- [ ] Design and test ownership-aware RLS policies before allowing any Supabase client-side table access.

### 4. Engineering quality
- [x] Define linting, formatting and test strategy (ESLint, Prettier and Jest).
- [x] Add CI checks for static analysis, unit tests, Prisma validation/generation and build; backend CI run 51121626605 passed all steps on the updated main branch, including audit gates, type check, lint, unit tests and production build.
- [x] Add server-generated request correlation IDs via the x-request-id response header.
- [x] Add newline-delimited structured JSON logging with safe request metadata and sensitive-value redaction; verified by passing backend CI run 51121626605.
- [x] Add liveness and PostgreSQL readiness endpoints with safe failure responses.
- [x] Configure scheduled dependency update monitoring with Dependabot.
- [x] Triage dependency advisories and add a high/critical npm audit gate. Prisma was updated to 6.19.3 with reviewed transitive overrides for deepmerge-ts 8.0.2 and effect 3.22.1. CI now reports zero production advisories and zero high/critical advisories overall; three moderate findings remain in the Nest CLI development toolchain.
- [x] Commit native Android and iOS platform scaffolding to main through reviewed PR #13; its Flutter analysis, widget tests and Android debug build passed on the PR branch.
- [ ] Verify the post-merge Flutter CI run on main (run 51121721383) before marking the committed scaffold fully verified.
- [ ] Add a reproducible lockfile and review dependency update PRs. Major-update proposals remain unmerged pending compatibility review; no dependency PR is auto-merged by this work.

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

1. Confirm post-merge Flutter CI and preserve the verified native platform scaffolding.
2. Backend CI and its production/high-critical dependency audit gates are green; continue the remaining security and privacy verification work.
3. Review production dependency advisories and establish a reproducible lockfile without unreviewed major upgrades.
4. Complete the threat-model review, authorization negative tests and privacy lifecycle decisions.
5. Configure and live-test Termii in a non-production environment.
6. Link the Vercel backend project after the GitHub Login Connection prerequisite is resolved; validate the NestJS runtime adapter before any deployment.

The DALMA Supabase project is provisioned and its initial schema is applied. The RLS migration is committed under backend/prisma/migrations/ and applied to all five core public tables. The database reports RLS enabled on each of those tables and currently reports no client-facing policies for them. This is intentional: Supabase anon/authenticated clients must not access these tables directly until ownership-aware policies are designed and tested. The NestJS backend remains the intended trusted data-access boundary; database credentials and any service-role secret must remain server-side and must never be placed in Flutter or committed to GitHub. Internal Supabase schemas (including Vault and migration metadata) are managed separately; the application-table RLS audit above covers the exposed public schema. The database password/connection URI has not been placed in GitHub or deployment settings. No production provider credentials, paid generation calls or payment processing are required to complete this phase. Environment validation rejects invalid ports, wildcard CORS, malformed database/cache URLs, partial Termii configuration and unsupported OTP settings. The initial threat model records trust boundaries, abuse scenarios and required controls, but it is not an independent security assessment. Structured JSON logging and safe request completion metadata are implemented; Backend CI run 51121626605 passed the production dependency audit, high/critical audit gate, Prisma validation/generation, type check, lint, unit tests and build. Flutter native Android and iOS scaffolding has been merged to main through PR #13 after its Flutter analysis, widget tests and Android debug build passed on the PR branch; post-merge Flutter CI run 51121721383 is in progress. Dependabot major-version proposals have not been merged.
