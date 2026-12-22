# DALMA Phase 1 Threat Model

**Status:** Initial engineering review — not an independent security assessment  
**Scope:** Flutter mobile client, NestJS API, Supabase PostgreSQL, OTP provider boundary, AI/media provider boundary, GitHub CI and planned Vercel hosting.

## 1. Assets to protect

- User identity and phone numbers.
- Authentication challenges, access/refresh tokens and recovery material.
- User projects, characters, documents, prompts, uploads and generated media.
- Credit balances, usage records and future payment references.
- Provider credentials, database credentials and signing secrets.
- Administrative actions, audit events and operational logs.

## 2. Trust boundaries

1. **Mobile device → API:** Treat every client field, device identifier, file and request as untrusted. Enforce authentication, validation, rate limits and authorization in NestJS.
2. **API → PostgreSQL:** Only trusted server code may use database credentials. Keep service-role credentials out of the Flutter application and repository.
3. **API → OTP provider:** Treat provider availability and responses as untrusted. Never expose OTP values or provider credentials in logs or client responses.
4. **API → AI/media providers:** Send only authorized data, use server-held credentials, validate returned media and enforce cost/usage limits.
5. **GitHub CI → deployment platform:** Build only reviewed code; expose deployment credentials only to protected deployment jobs. No production deployment is configured yet.
6. **Operator → production systems:** Require least privilege, traceable changes, secret rotation and an auditable release process.

## 3. Threat scenarios and required controls

| Threat | Impact | Required controls / current status |
|---|---|---|
| OTP brute force, enumeration or resend abuse | Account takeover, SMS cost abuse | Expiry, attempt limits, cooldown, per-phone/IP/device throttles, generic responses and abuse monitoring. Unit tests cover resend cooldown, missing/expired challenges, provider rejection, successful single consumption and replay/race rejection; the 60-second per-phone reservation is a PostgreSQL atomic upsert. Live Termii credentials and end-to-end delivery verification remain unconfigured. |
| Cross-user object access (IDOR) | Exposure or modification of another user's data | Backend ownership checks on every resource operation; automated cross-account negative tests before feature release. |
| Direct public database access | Bulk disclosure or tampering | RLS is enabled on all six application tables, and `anon`/`authenticated` privileges are revoked; no client-facing policies are defined. Keep database access behind NestJS until ownership-aware policies are tested. |
| Leaked database/provider secret | Data breach, provider spend or account compromise | Server-only secrets, least privilege, protected environment variables, log redaction and rotation. No production DB URI has been copied to GitHub or Vercel. |
| Malicious uploads or prompt injection | Code execution, data exfiltration or unsafe provider actions | File size/type validation, isolated processing, malware/content checks, SSRF controls and treating prompts/uploads/provider outputs as untrusted. Detailed upload pipeline remains future work. |
| AI/media cost abuse | Unexpected spend and service exhaustion | Server-side quotas, per-user rate limits, provider budgets, idempotency and auditable usage ledger. Not yet implemented end-to-end. |
| Voice cloning/identification misuse | Impersonation, privacy and biometric harm | Explicit consent and rights checks, anti-impersonation restrictions, restricted access, retention/deletion controls and abuse reporting. Feature is not enabled. |
| Credit race/double charge | Financial loss and incorrect balances | Append-only ledger, transactional reservations/charges/refunds and idempotency keys. Financial subsystem is not implemented yet. |
| Admin privilege misuse | Unauthorized data access or configuration changes | Role checks, least privilege, audit trail, strong admin authentication and alerting. Admin feature is not enabled. |
| Deployment/CI secret exposure | Production compromise | Minimal workflow permissions, protected deployment environments, reviewed dependencies, no secrets in logs or build artifacts. Vercel Git connection is currently blocked; no deployment secrets are configured. |

## 4. Existing safeguards verified in Phase 1

- NestJS backend has request validation/configuration foundations, rate-limiting foundation, Helmet and safe health/readiness behavior.
- Server-generated request IDs are returned in the `x-request-id` header.
- Structured logger tests verify that arbitrary message/error text, unapproved metadata, reserved-field overrides and phone-number path segments are not emitted.
- Supabase RLS is enabled on `User`, `Account`, `Project`, `Character`, `OtpChallenge` and `OtpRequestThrottle`.
- Direct table privileges for `anon` and `authenticated` have been revoked on all six core tables, and default privileges for future tables/sequences/functions created by `postgres` in `public` have been tightened.
- Database privilege checks confirm `anon` and `authenticated` have no SELECT/INSERT/UPDATE/DELETE privileges on those tables. No client-facing RLS policies are intentionally defined until the DALMA identity-to-database ownership model is reviewed.
- GitHub Actions runs backend schema validation, type checking, linting, unit tests and build; CI also enforces zero high/critical and zero production npm advisories. Three moderate advisories remain in the development-only Nest CLI toolchain.
- Dependabot is configured for backend npm, Flutter pub and GitHub Actions dependencies.
- Flutter CI run 51121721383 passed analysis, widget tests, native platform scaffolding and an Android debug build.

## 5. Required tests before Phase 1 can be closed

- OTP unit tests cover expired/missing challenge, wrong-code/provider rejection, resend cooldown and replay; real Termii delivery, provider-side attempt limits and enumeration-resistance tests remain release gates.
- Authenticated user A cannot read, update or delete user B's resources.
- Anonymous and authenticated Supabase client roles cannot read or mutate core tables; PostgreSQL privilege checks confirmed the explicit revocations. Verify both table privileges and RLS behavior after every access-control migration.
- Server-only service credentials are absent from Flutter assets, Git history and client logs.
- Upload validation rejects oversized, mismatched and malicious inputs.
- AI request quotas, provider timeouts, retries and idempotency prevent duplicate charges.
- Credit ledger operations remain correct under concurrent requests.
- Secret redaction and request correlation are verified in structured logs.
- Backup restore and deletion/retention behavior are tested before production launch.

## 6. Residual risks and exclusions

This is an initial engineering threat model, not a penetration test, formal privacy impact assessment, legal opinion or guarantee of security. OTP provider setup, ownership-aware authorization tests, upload isolation, credit ledger, AI usage controls, admin audit controls, production secrets management, backup/restore and independent security review remain open. No production release should occur until applicable controls are implemented and verified.
