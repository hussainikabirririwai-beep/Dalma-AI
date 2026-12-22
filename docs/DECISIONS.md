# DALMA Architecture Decision Log

Use this file to record decisions that affect architecture, security, cost or long-term maintenance. Each decision should include context, the choice, alternatives and consequences.

## D-001 — Flutter for mobile

**Status:** Accepted  
**Decision:** Use Flutter for the Android and iOS application.  
**Reason:** A shared cross-platform client supports consistent product behavior and reduces duplicated mobile implementation.  
**Consequences:** Platform-specific integrations must be isolated behind Flutter plugins or platform channels and tested on both platforms.

## D-002 — Modular backend before microservices

**Status:** Proposed  
**Decision:** Start with a modular backend with clear domain boundaries. Do not begin with a distributed microservice system.  
**Reason:** The early product benefits from simpler deployment, transactions and local development.  
**Consequences:** Module boundaries and interfaces must remain explicit so high-load components can be separated later if justified.

## D-003 — Server-side AI Router and provider adapters

**Status:** Accepted  
**Decision:** Route AI operations through the DALMA backend. Provider-specific integrations live behind adapters.  
**Reason:** Protect provider credentials, centralize authorization and usage controls, enable provider substitution and normalize errors/results.  
**Consequences:** Every feature must pass an end-to-end Request → Provider → Response verification before release.

## D-004 — PostgreSQL as the system of record

**Status:** Proposed  
**Decision:** Use PostgreSQL as the primary relational database.  
**Reason:** DALMA needs transactional integrity for identity, projects, asynchronous jobs and credit ledger entries.  
**Consequences:** Select hosting, migration and backup tooling during Phase 1.

## D-005 — Redis and durable background jobs

**Status:** Proposed  
**Decision:** Use Redis-backed queues or an equivalent durable job system for long-running media operations.  
**Reason:** Video and other long-running operations must survive client disconnects and worker restarts.  
**Consequences:** Job lifecycle, retry policy, idempotency and dead-letter handling must be implemented and tested.

## Open decisions

- Backend framework: NestJS, Fastify or another TypeScript framework.
- Database migration tooling and hosting.
- Queue library and worker deployment model.
- Object storage provider and signed URL policy.
- OTP/authentication provider and fallback/recovery process.
- AI provider shortlist by capability, quality, region, latency and cost.
- CI, deployment and monitoring stack.
