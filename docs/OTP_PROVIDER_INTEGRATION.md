# DALMA Phone OTP Integration

**Provider:** Termii  
**Implementation:** NestJS server-side adapter  
**Status:** API contract reviewed against Termii's current public documentation; live delivery and verification remain untested because production credentials and an approved Sender ID are not configured.

## Provider contract

The backend uses the account-specific Base URL from the Termii dashboard. The base URL is not assumed to be a universal regional endpoint.

### Send token

- Method: `POST`
- Path: `/api/sms/otp/send`
- Required payload: `api_key`, `message_type`, `pin_type`, `to`, `from`, `channel`, `pin_attempts`, `pin_time_to_live`, `pin_length`, `pin_placeholder`, `message_text`.
- DALMA uses numeric six-digit PINs, E.164 input normalized to digits for Termii, a five-minute default expiry, three attempts by default, and a configurable `generic` or `dnd` channel.
- The adapter accepts the documented `pinId` and `pin_id` response variants and requires a successful status before storing a challenge.

### Verify token

- Method: `POST`
- Path: `/api/sms/otp/verify`
- Required payload: `api_key`, `pin_id`, `pin`.
- The adapter accepts `verified: true` or `verified: "True"`.
- DALMA consumes a challenge once only after provider verification succeeds and the challenge remains unexpired.

## Abuse controls

- The request endpoint is limited to three requests per minute per source IP.
- The verification endpoint is limited to five attempts per minute per source IP.
- A 60-second per-phone resend cooldown is reserved with a PostgreSQL atomic upsert in `OtpRequestThrottle`, so concurrent API instances cannot both pass the cooldown check.
- The throttle table is RLS-enabled and inaccessible to `anon`/`authenticated` roles; scheduled cleanup of stale phone-number throttle rows remains a pre-production task.
- Termii enforces the configured PIN attempt count and expiry.
- Provider keys remain server-side and are never sent to the Flutter application.
- Provider errors are translated to safe API errors; raw provider responses and credentials are not logged.

## Configuration

See `backend/.env.example` for the complete variable list. The backend validates:
- HTTPS for the account-specific Termii Base URL.
- All-or-none configuration of Base URL, API key and Sender ID.
- OTP expiry between 1 and 60 minutes.
- OTP attempts between 1 and 10.
- Channel restricted to `generic` or `dnd`.

## Release verification still required

1. Configure credentials securely in a non-production environment and confirm the approved Sender ID and account Base URL.
2. Send a real OTP to a controlled test number and confirm delivery.
3. Verify a correct code, reject an incorrect code, reject an expired code and reject replay.
4. Confirm the provider-side attempt limit and resend cooldown.
5. Verify that logs contain no OTP, phone number, API key, PIN ID or raw provider response.
6. Record delivery cost and provider response behavior for the selected route before enabling signup for real users.

## Official provider references

- Send Token: https://developer.termii.com/send-token/
- Verify Token: https://developer.termii.com/verify-token/
- Authentication and account-specific Base URL: https://developer.termii.com/authentication/
