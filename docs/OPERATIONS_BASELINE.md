# DALMA Operations Baseline

## Request correlation and structured logs

The backend generates a fresh UUID for every request and returns it in the `x-request-id` response header. Client-provided request IDs are not trusted. The API writes newline-delimited JSON application logs with timestamp, severity, service and message fields. Completed HTTP requests include the server-generated request ID, allowlisted HTTP method, normalized path, response status and duration. The logger accepts only these approved metadata fields, protects reserved log fields from override, and replaces arbitrary framework messages/error text with static event labels.

Do not log authorization headers, OTPs, passwords, provider secrets, raw session tokens, request bodies, query strings, user prompts, generated content or untrusted error stacks. URL path identifiers and phone-number path segments are normalized before request logging. Log retention and access must be restricted and configured by the hosting environment.

## Health checks

- Liveness: `GET /api/v1/health` reports whether the API process responds.
- Readiness: `GET /api/v1/health/ready` checks that PostgreSQL is configured and answers a lightweight query. It returns HTTP 503 when the dependency is missing or unavailable.

Liveness must not depend on external services. Readiness must not reveal connection strings or internal exception details.

## Dependency and vulnerability review

- Keep direct dependencies pinned by the committed `backend/package-lock.json`; Backend CI installs with `npm ci`.
- Review dependency updates and security advisories before merging.
- Run package-manager audit in CI and triage findings; do not blindly apply breaking major upgrades.
- Separate development, staging and production secrets.
- Rotate exposed credentials immediately and record the incident without copying secret values into tickets or logs.

## Release gate

A release candidate must have passing CI, reviewed migrations, verified database backups and restoration procedure, configured health checks, and a documented rollback plan. A green CI run alone is not production readiness.
