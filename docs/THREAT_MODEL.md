# DALMA Phase 1 Threat Model

**Status:** Initial engineering review — not an independent security assessment  
**Scope:** Flutter mobile client, NestJS API, Supabase PostgreSQL, Termii OTP boundary, planned AI/media provider boundary, GitHub CI and Vercel production hosting.

## 1. Assets to protect

- User identity and phone numbers.
- Authentication challenges, sessions and recovery material.
- User projects, characters, documents, prompts, uploads and generated media.
- Credit balances, usage records and future payment references.
- Provider credentials, database credentials and signing secrets.
- Administrative actions, audit events and operational logs.

## 2. Trust boundaries

1. **Mobile device → API:** Treat every client field, device identifier, file and request as untrusted. Enforce validation, throttling and authorization in NestJS.
2. **API → PostgreSQL:** Only trusted server code may use database credentials. Keep database credentials and service-role keys out of Flutter and source control.
3. **API → Termii:** Treat provider availability and responses as untrusted. Never expose OTP values, PIN IDs or provider credentials in logs or client responses.
4. **API → AI/media providers:** Send only authorized data, use server-held credentials, validate returned media and enforce cost/usage limits.
5. **GitHub CI → deployment platform:** Build reviewed code; expose deployment credentials only to protected deployment jobs.
6. **Operator → production systems:** Require least privilege, traceable changes, secret rotation and an auditable release process.

## 3. Threat scenarios and controls

| Threat | Impact | Required controls / current status |
|---|---|---|
| OTP brute force, enumeration or resend abuse | Account takeover, SMS cost abuse | OTP expiry and provider attempt limits, route throttling, generic responses and abuse monitoring. Unit tests cover cooldown, missing/expired challenge, provider rejection, successful consumption and replay/race rejection. The 60-second per-phone reservation is a PostgreSQL atomic upsert. Live Termii delivery remains unverified. |
| Distributed rate-limit bypass | Abuse spread across serverless instances | Vercel WAF now applies a 30 requests / 60 seconds per-source-IP fixed-window limit to OTP request and verification routes before requests reach the API. WAF counters are regional, and the NestJS throttler still uses process-local storage; this is defense in depth, not a globally consistent shared application store. A shared store remains open. Per-phone cooldown is database-backed. |
| Cross-user object access (IDOR) | Exposure or modification of another user's data | Enforce ownership and permission checks on every protected resource operation. Automated cross-account negative tests are required before resource features launch. |
| Direct public database access | Bulk disclosure or tampering | RLS is enabled on all six core tables and anon/authenticated table privileges are revoked. No client-facing policies are defined. Keep application access behind NestJS until identity mapping and ownership policies are reviewed. |
| Leaked database/provider secret | Data breach, provider spend or account compromise | Keep secrets server-side in protected deployment settings, use least privilege, redact logs and rotate credentials. The Vercel project has a server-side DATABASE_URL; no secret values are stored in GitHub or this document. |
| Malicious uploads or prompt injection | Code execution, data exfiltration or unsafe provider actions | Validate size/type, isolate processing, scan content, apply SSRF controls and treat prompts/uploads/provider outputs as untrusted. Detailed upload pipeline remains future work. |
| AI/media cost abuse | Unexpected spend and service exhaustion | Add server-side quotas, shared rate limits, provider budgets, idempotency and an auditable usage ledger before generation features launch. Not implemented end-to-end yet. |
| Voice cloning/identification misuse | Impersonation, privacy and biometric harm | Require explicit consent and rights checks, anti-impersonation restrictions, access controls, retention/deletion and abuse reporting. Features are not enabled. |
| Credit race/double charge | Financial loss and incorrect balances | Use an append-only ledger, transactional reservations/charges/refunds and idempotency keys. Financial subsystem is not implemented yet. |
| Admin privilege misuse | Unauthorized data access or configuration changes | Require role checks, least privilege, strong admin authentication, audit trails and alerting. Admin feature is not enabled. |
| Deployment/CI secret exposure | Production compromise | Use minimal workflow permissions, protected deployment environments, reviewed dependencies and no secrets in logs/build artifacts. Vercel production deployment is active; the database URL is stored as a server-side environment secret. |

## 4. Existing safeguards verified in Phase 1

- NestJS backend includes request validation, security headers through Helmet, a global rate-limiting guard, auth-route throttling and safe health/readiness behavior.
- Vercel WAF has an active fixed-window rule for `/api/v1/auth/otp/request` and `/api/v1/auth/otp/verify`: 30 requests per 60 seconds per source IP, returning the configured rate-limit response before traffic reaches the backend. WAF counters are regional; do not treat this as a global distributed application store.
- The daily OTP cleanup endpoint requires a production-only 32+ character bearer secret and compares it using a constant-time check; an unauthenticated production request was verified to return HTTP 401. Cleanup retains a 24-hour grace period after OTP expiry/consumption and after the last resend-throttle activity.
- Server-generated request IDs are returned in the `x-request-id` response header.
- Structured logger tests verify that arbitrary message/error text, unapproved metadata, reserved-field overrides and phone-number path segments are not emitted.
- The Vercel production deployment is READY. `GET /api/v1/health` returned HTTP 200, and `GET /api/v1/health/ready` returned HTTP 200 with `database: ok`.
- Supabase RLS is enabled on `User`, `Account`, `Project`, `Character`, `OtpChallenge` and `OtpRequestThrottle`.
- Direct table privileges for `anon` and `authenticated` have been revoked on all six core tables. Default privileges for future tables/sequences/functions created by `postgres` in `public` have been tightened.
- PostgreSQL privilege checks confirmed anon/authenticated have no SELECT/INSERT/UPDATE/DELETE privileges on those tables. No client-facing RLS policies are intentionally defined until DALMA identity-to-database ownership is designed and tested.
- The Vercel project has a server-side `DATABASE_URL`; its secret value is not stored in GitHub or this document.
- GitHub Actions runs backend schema validation, type checking, linting, unit tests and build; CI enforces high/critical and production npm audit gates. At the last recorded review, three moderate advisories remained in the development-only Nest CLI toolchain.
- Dependabot is configured for backend npm, Flutter pub and GitHub Actions dependencies.
- Flutter Android/iOS scaffolding and its analysis, widget tests and Android debug build have passed CI.

## 5. Required tests before Phase 1 closure / launch

- Verify real Termii delivery, correct/incorrect/expired/replayed codes and provider-side attempt limits in a controlled non-production environment.
- Add a shared application-level store for globally consistent per-IP throttling; the Vercel WAF rule is regional edge protection and does not replace this control.
- Authenticated user A cannot read, update or delete user B's resources.
- Anonymous and authenticated Supabase client roles cannot read or mutate core tables; repeat privilege and RLS checks after access-control migrations.
- Server-only credentials are absent from Flutter assets, Git history and client logs.
- Upload validation rejects oversized, mismatched and malicious inputs before file-processing features launch.
- AI quotas, provider timeouts, retries and idempotency prevent duplicate jobs and charges before AI generation features launch.
- Credit ledger operations remain correct under concurrent requests before credits/payments launch.
- Secret redaction and request correlation remain verified in structured logs.
- Backup restore, retention and deletion behavior are tested before production launch.

## 6. Residual risks and exclusions

This is an initial engineering threat model, not a penetration test, formal privacy impact assessment, legal opinion or guarantee of security. Prisma migration baseline, live OTP delivery, globally consistent shared rate-limit storage, ownership-aware authorization tests, upload isolation, credit ledger, AI usage controls, admin audit controls, backup/restore and independent security review remain open. No production release should occur until applicable controls are implemented and verified.
