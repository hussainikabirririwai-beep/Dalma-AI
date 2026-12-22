# DALMA Authentication Foundation

## Termii OTP integration

The backend includes a Termii adapter for the documented token send and verify APIs. It uses the account-specific HTTPS base URL, API key and approved sender ID from server-side environment configuration. The API key must be stored as a deployment secret and must never be committed to GitHub or shipped in the mobile app.

- Send: `POST /api/sms/otp/send`
- Verify: `POST /api/sms/otp/verify`
- Six-digit numeric OTP, three provider-side attempts and five-minute default expiry.
- Provider `pin_id` is stored in PostgreSQL; the OTP itself is not stored by DALMA.
- Challenges have a 60-second resend cooldown and are consumed atomically after successful provider verification.
- The provider adapter requires HTTPS and applies a request timeout.

## Configuration

Set `TERMII_BASE_URL`, `TERMII_API_KEY`, `TERMII_SENDER_ID`, and optionally `TERMII_CHANNEL`, `TERMII_OTP_TTL_MINUTES`, and `TERMII_OTP_ATTEMPTS` in the backend deployment environment. Also configure `DATABASE_URL` and apply the Prisma migration before enabling the endpoints.

## Current completion boundary

The provider integration and OTP challenge persistence are implemented in source. Live SMS delivery and end-to-end verification are not yet confirmed because no Termii account credentials, approved sender ID or production database connection have been supplied/configured. Until those are set, the API fails closed.

Successful phone verification currently returns a verified result only. User registration, login session issuance, refresh-token rotation, account recovery, number-change flow, device enrollment and passkeys are separate upcoming work and must not be inferred as complete.

## Security requirements

- Keep Termii credentials in server-side secret storage.
- Never log OTPs, raw tokens, provider credentials or full authentication payloads.
- Keep provider attempt limits and short expiry enabled.
- Apply abuse controls at the API gateway and provider layers.
- Add retention/cleanup for expired challenge records before production scale.
