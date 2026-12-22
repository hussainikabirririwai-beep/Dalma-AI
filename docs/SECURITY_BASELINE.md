# DALMA Security Baseline

This document defines minimum requirements for design and implementation. It is not a substitute for a professional security review, penetration test or legal/privacy assessment before launch.

## 1. Identity and sessions

- Use established authentication libraries and providers; do not design custom cryptography.
- Verify phone numbers using a server-controlled OTP flow if phone login is enabled.
- Enforce OTP expiry, attempt limits, resend cooldowns and abuse controls.
- DALMA's current Termii integration applies per-IP request and verification throttles, an atomic database-backed 60-second per-phone resend reservation, provider-side PIN attempt limits and bounded expiry settings. Unit tests cover challenge expiry, rejection and replay; live provider verification remains a release prerequisite.
- Store passwords only with a modern password-hashing function if passwords are supported.
- Support session revocation and logout from individual devices.
- Consider passkeys or multi-factor authentication for stronger account protection.
- Use secure, platform-appropriate storage for mobile refresh/session tokens.
- Do not log OTP values, passwords, session tokens or recovery codes.

## 2. Authorization and tenant isolation

- Deny access by default.
- Check ownership and permission on every protected resource request.
- Enforce role and entitlement checks on the backend.
- Current database boundary: Flutter calls NestJS; no client-side Supabase table access is enabled. RLS is on for all six core tables and `anon`/`authenticated` table privileges are revoked. See `docs/DATABASE_ACCESS_BOUNDARY.md`.
- Never rely on a hidden button or client-side role check as authorization.
- Test cross-account access attempts for conversations, projects, documents, assets and jobs.
- Restrict administrative routes and record privileged actions in an audit log.

## 3. Secrets and provider credentials

- Keep provider API keys, database credentials, signing keys and service tokens on trusted server infrastructure.
- A tracked-file audit found only the placeholder `backend/.env.example`; no real `.env` or credential file is tracked. Never paste live secrets into chat or source control.
- Use environment-specific secret management; never commit secrets to Git.
- Rotate credentials when exposed or when rotation is required by policy.
- Use least-privilege service credentials and separate development, staging and production secrets.
- Redact secret-like values from logs, errors and telemetry.

## 4. API and application security

- Use HTTPS for all production traffic.
- Validate request schemas, size limits, file types and content constraints server-side.
- Apply rate limits to authentication, uploads, AI requests and expensive operations.
- Use idempotency keys for retryable operations that can create jobs or affect credits.
- Set upload limits and scan/validate files before processing.
- Protect against insecure direct object references, injection, SSRF and unsafe file handling.
- Return safe error messages; do not disclose stack traces or internal provider responses.
- Apply dependency updates and automated vulnerability checks.

## 5. AI and media safety

- Apply policy and authorization checks before sending content to external providers.
- Treat user uploads, prompts and provider outputs as untrusted input.
- Validate provider responses and media metadata before storing or displaying outputs.
- Require explicit authorization/consent for voice cloning and any biometric voice identification workflow.
- Do not provide a voice-cloning flow that enables impersonation, fraud or non-consensual use.
- Provide reporting, takedown and abuse-handling processes before public availability.
- Apply appropriate retention and deletion controls to voice samples, reference images and generated media.

## 6. Privacy and data lifecycle

- Collect only data needed for the feature.
- Explain what is stored, why it is stored and how long it is retained.
- Define export and deletion workflows. The engineering draft is in `docs/DATA_LIFECYCLE_POLICY.md`; its proposed retention periods require product-owner approval and legal/privacy review before launch.
- Use private storage by default and short-lived signed links for authorized downloads.
- Restrict access to raw user content and sensitive processing artifacts.
- Define backup retention and deletion behavior before production launch.

## 7. Credits and financial integrity

- Store balances as server-derived values from an append-only ledger.
- Use database transactions and idempotency to prevent double charging or double refunds.
- Do not accept client-provided prices, balances or provider usage as authoritative.
- Record the reason, amount, currency/unit, reference and status for each ledger entry.
- Provide reconciliation for reserved, charged, released and refunded amounts.

## 8. Operational controls

- Separate development, staging and production environments.
- Restrict production access to authorized operators.
- Keep audit trails for configuration and administrative changes.
- Monitor authentication abuse, provider spend, unusual usage and failed jobs.
- Prepare incident response, credential rotation and backup restoration procedures.
- Perform independent security and privacy reviews before public launch.
