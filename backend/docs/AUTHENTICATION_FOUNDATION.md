# DALMA Authentication Foundation

## Current API contract

- `POST /api/v1/auth/otp/request` accepts an E.164 phone number.
- `POST /api/v1/auth/otp/verify` accepts an E.164 phone number and a six-digit code.

The endpoints currently fail closed with HTTP 503 because no SMS provider or secure OTP store has been configured. This is intentional. No test code is sent, no fixed OTP is accepted, and no session is issued.

## Required production implementation

Before enabling registration or login, implement and verify:

1. SMS provider adapter with delivery callbacks and provider error handling.
2. Cryptographically secure OTP generation; store only a keyed hash, never plaintext.
3. Short expiry, single-use semantics, resend cooldown, per-phone/IP/device limits and abuse monitoring.
4. Attempt limits and lockout/backoff without revealing whether an account exists.
5. Atomic verification and consumption to prevent replay.
6. Session issuance only after successful verification, using secure rotating refresh tokens and hashed token storage.
7. Device registration and risk signals without treating a device fingerprint as a secret or sole identity proof.
8. Recovery flow with equivalent protections and audit events.
9. Data minimization, retention rules, consent and privacy notices.

## Identity decisions still required

Phone number is the primary sign-in identifier in the product plan. Account linking, number changes, lost-SIM recovery, duplicate-account handling, passkeys and optional liveness checks must be designed before production activation.

## Security rule

Never log OTPs, raw session tokens, provider secrets or full authentication payloads. Keep all provider credentials in server-side secret storage. API success must mean a real provider request and verified response—not a mocked result.
