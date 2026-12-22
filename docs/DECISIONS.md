# DALMA Architecture Decision Log

Use this file to record decisions that affect architecture, security, cost or long-term maintenance. Each decision should include context, the choice, alternatives and consequences.

## D-001 — Flutter for mobile

**Status:** Accepted  
**Decision:** Use Flutter for the Android and iOS application.  
**Reason:** A shared cross-platform client supports consistent product behavior and reduces duplicated mobile implementation.  
**Consequences:** Platform-specific integrations must be isolated behind Flutter plugins or platform channels and tested on both platforms.

## D-002 — Modular NestJS backend before microservices

**Status:** Accepted  
**Decision:** Start with a NestJS modular monolith with clear domain boundaries. Do not begin with a distributed microservice system.  
**Reason:** The early product benefits from simpler deployment, transactions and local development.  
**Consequences:** Module boundaries and interfaces must remain explicit so high-load components can be separated later if justified.

## D-003 — Server-side AI Router and provider adapters

**Status:** Accepted  
**Decision:** Route AI operations through the DALMA backend. Provider-specific integrations live behind adapters.  
**Reason:** Protect provider credentials, centralize authorization and usage controls, enable provider substitution and normalize errors/results.  
**Consequences:** Every feature must pass an end-to-end Request → Provider → Response verification before release.

## D-004 — PostgreSQL as the system of record

**Status:** Accepted  
**Decision:** Use PostgreSQL as the primary relational database, hosted by the DALMA Supabase project for the initial implementation.  
**Reason:** DALMA needs transactional integrity for identity, projects, asynchronous jobs and credit ledger entries.  
**Consequences:** Prisma schema and versioned migration files are the application schema source of truth. The hosted Supabase project was initially provisioned through the Supabase migration runner, not Prisma's `_prisma_migrations` table. Do not run `prisma migrate deploy` against that project until the safe baseline/reconciliation procedure in `docs/MIGRATION_BASELINE.md` is completed and verified. Production backups, restore tests, connection pooling and operational ownership must be confirmed before launch.

## D-005 — Durable background jobs

**Status:** Accepted  
**Decision:** Use Supabase Queues (Postgres-native `pgmq`) as DALMA's initial durable message queue. Keep the `MediaJob`/domain job record in PostgreSQL as the authoritative business state; queue messages carry only a job ID, operation type and schema version. Use logged/basic queues for durable work, not unlogged queues.  
**Reason:** DALMA already uses Supabase PostgreSQL. A Postgres-native queue avoids adding a separate Redis service and its operational cost during the initial build, while providing durable messages, visibility timeouts and message archival.  
**Consequences:** Consumers must use bounded retries, visibility-timeout extension where needed, idempotent provider submissions, explicit acknowledgement only after safe state transitions, and a dead-letter/archive policy. The queue is not yet provisioned; worker runtime and scheduling will be validated before asynchronous media generation. Redis may be added later only for a demonstrated caching or coordination need.

## D-006 — Supabase Row Level Security baseline

**Status:** Accepted  
**Decision:** Enable RLS on all initial public application tables. Keep client-facing policies absent until the authentication model and ownership predicates are designed and tested.  
**Reason:** Deny direct anon/authenticated table access by default while NestJS remains the trusted data-access boundary.  
**Consequences:** Never ship Supabase database credentials or service-role keys in Flutter. Any future direct client access requires explicit least-privilege policies and cross-account isolation tests.

## D-007 — Vercel Git integration

**Status:** Blocked — GitHub Login Connection required  
**Decision:** Target a Vercel project rooted at backend/ only after the repository can be linked and the NestJS runtime adapter/build configuration has been validated. No deployment is authorized by this decision.  
**Reason:** DALMA is a Flutter mobile client plus a NestJS API; the mobile client is not the Vercel deployment target.  
**Consequences:** The current Vercel account connection could not link the repository because Vercel reports that a GitHub Login Connection must first be added. Do not create a production deployment or place database credentials in deployment settings until this is resolved and the backend runtime has been tested.

## Open decisions

- Durable queue and worker deployment model.
- Object storage provider and signed URL policy.
- OTP/authentication provider and fallback/recovery process.
- AI provider shortlist by capability, quality, region, latency and cost.
- Production secrets management, backup retention and monitoring stack.

## D-008 — NestJS-only access to application tables

**Status:** Accepted  
**Decision:** Flutter clients call NestJS APIs; they do not access the DALMA application tables directly through Supabase Data API. RLS remains enabled, and `anon`/`authenticated` privileges are revoked on all six current application tables.  
**Reason:** DALMA's initial identity and authorization model is implemented in NestJS, not Supabase Auth JWT claims. Creating generic Supabase policies before identity mapping would risk cross-account access.  
**Consequences:** Any future direct Supabase client access requires a separately reviewed identity mapping, least-privilege grants, ownership-aware policies and negative cross-account tests. Keep `service_role` and database credentials server-side.

## D-009 — Atomic OTP resend cooldown

**Status:** Accepted  
**Decision:** Use a PostgreSQL upsert reservation keyed by phone number to enforce the 60-second OTP resend cooldown across concurrent API instances.  
**Reason:** A read-then-send check alone can race when two API instances receive requests simultaneously.  
**Consequences:** The throttle table is private to the backend and requires scheduled cleanup of stale phone-number records. Live Termii delivery remains blocked on non-production credentials.

## D-010 — Data lifecycle policy

**Status:** Draft  
**Decision:** Use the engineering proposal in `docs/DATA_LIFECYCLE_POLICY.md` as the starting point for retention, export and deletion workflows.  
**Reason:** DALMA stores identity data, user content, generated media and potentially sensitive voice/reference material.  
**Consequences:** Proposed retention periods and legal wording require product-owner approval and privacy counsel review before public launch.
