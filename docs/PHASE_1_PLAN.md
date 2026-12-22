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

### 2. Architecture
- [x] Define Flutter client and backend boundary.
- [x] Define backend domain modules.
- [x] Define AI Router and provider adapter boundary.
- [x] Define synchronous and asynchronous request flows.
- [x] Confirm backend framework and implementation package layout (NestJS modular backend).
- [x] Provision the DALMA Supabase PostgreSQL project in Mumbai and apply the initial core schema; background-job strategy remains open.
- [x] Record the initial PostgreSQL/Supabase decision and migration baseline; remaining architecture trade-offs are tracked in decisions.

### 3. Security and privacy
- [x] Define secret-handling rules.
- [x] Define authorization and resource-ownership requirements.
- [x] Define baseline requirements for uploads, logs and AI/media flows.
- [ ] Select authentication/OTP approach.
- [ ] Define data retention, export and deletion requirements.
- [x] Define environment-based configuration and server-side secret handling; production secret manager selection remains open.
- [ ] Complete threat-model review; Supabase currently reports RLS disabled on the five initial public tables, and policies must be designed before any client-side table access.

### 4. Engineering quality
- [x] Define linting, formatting and test strategy (ESLint, Prettier and Jest).
- [x] Add CI checks for static analysis, unit tests, Prisma validation/generation and build; backend CI passed on the corrected auth commit.
- [x] Add server-generated request correlation IDs via the `x-request-id` response header; structured JSON logging remains pending.
- [x] Add liveness and PostgreSQL readiness endpoints with safe failure responses.
- [ ] Establish dependency and vulnerability scanning; initial CI install reported 7 dependency vulnerabilities (3 moderate, 4 high), requiring triage.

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

1. Confirm and record the backend framework and tooling.
2. Add repository hygiene and CI configuration.
3. Scaffold backend modules and configuration validation.
4. Scaffold Flutter app structure and theme tokens.
5. Add automated checks and verify both projects from a clean environment.

The DALMA Supabase project is provisioned and its initial schema is applied. The migration is committed under `backend/prisma/migrations/`. Do not expose these tables through the Supabase client until RLS policies are designed and enabled. The database password/connection URI has not been placed in GitHub or deployment settings. No production provider credentials, paid generation calls or payment processing are required to complete this phase. Environment validation now rejects invalid ports, wildcard CORS, malformed database/cache URLs and partial Termii configuration. Automated tests cover environment validation, health/readiness and request-ID middleware; passing status must be confirmed by CI before marking them verified.
