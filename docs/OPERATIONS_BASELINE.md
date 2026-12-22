# DALMA Operations Baseline

## Request correlation

The backend generates a fresh UUID for every request and returns it in the `x-request-id` response header. Client-provided request IDs are not trusted. Application and infrastructure logs should include this ID when request-scoped logging is introduced. Do not log authorization headers, OTPs, passwords, provider secrets, raw session tokens or sensitive user content.

## Health checks

- Liveness: `GET /api/v1/health` reports whether the API process responds.
- Readiness: `GET /api/v1/health/ready` checks that PostgreSQL is configured and answers a lightweight query. It returns HTTP 503 when the dependency is missing or unavailable.

Liveness must not depend on external services. Readiness must not reveal connection strings or internal exception details.

## Dependency and vulnerability review

- Keep direct dependencies pinned by the committed lockfile once dependency installation is established.
- Review dependency updates and security advisories before merging.
- Run package-manager audit in CI and triage findings; do not blindly apply breaking major upgrades.
- Separate development, staging and production secrets.
- Rotate exposed credentials immediately and record the incident without copying secret values into tickets or logs.

## Release gate

A release candidate must have passing CI, reviewed migrations, verified database backups and restoration procedure, configured health checks, and a documented rollback plan. A green CI run alone is not production readiness.
