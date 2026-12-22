# DALMA Database Access Boundary

## Current decision

The Flutter clients do not connect directly to the Supabase Data API for application records. They call the DALMA NestJS API. NestJS is the trusted data-access boundary and connects to PostgreSQL using server-only credentials.

## Core public tables

The following tables have Row Level Security enabled:

- `User`
- `Account`
- `Project`
- `Character`
- `OtpChallenge`, and `OtpRequestThrottle`

No client-facing RLS policies are intentionally defined yet. In addition, direct table privileges for the PostgreSQL `anon` and `authenticated` roles have been revoked on all six tables. Default privileges for new tables, sequences and functions created by the `postgres` role in `public` have also been tightened.

This is deliberate deny-by-default behavior, not a missing implementation. Do not add broad `TO authenticated USING (true)` policies or generic policies without mapping the verified DALMA user identity to the database identity.

## Verified database permissions

After migrations `20261222172529_revoke_public_client_access_core_tables` , `20261222172813_create_otp_request_throttle` and `20261222173242_align_otp_throttle_timestamp_precision`:

- `anon`: no SELECT, INSERT, UPDATE or DELETE privileges on all six core tables.
- `authenticated`: no SELECT, INSERT, UPDATE or DELETE privileges on all six core tables.
- `postgres`: existing server/database owner access remains.
- `service_role`: existing privileges remain; its key is privileged and must never enter Flutter, public builds, logs or source control.

RLS remains enabled on every core table. The application currently uses the NestJS API, not a Supabase client-side database session.

## Requirements before enabling client-side database access

1. Define how DALMA's verified user ID is bound to the Postgres request identity.
2. Design per-table ownership policies, including related-resource ownership for Character → Project → User.
3. For UPDATE policies, include both `USING` and `WITH CHECK` so ownership cannot be reassigned.
4. Keep OTP challenges and credential/account internals inaccessible to client roles.
5. Test anonymous denial, user A versus user B, cross-project character access, attempted ownership reassignment, and delete behavior.
6. Only then grant the minimum table privileges required by the intended Data API operations.

## Operational guardrails

- Never place database passwords, direct connection strings, service-role keys or secret keys in Flutter or Git.
- Use a restricted database role for the application where feasible; do not use a Supabase service-role key as a substitute for user authorization.
- Keep migrations under `backend/prisma/migrations` and verify database state after each migration.
- Supabase's RLS-enabled/no-policy advisor notice is expected while the tables are intentionally private. Review it again whenever the access architecture changes.
