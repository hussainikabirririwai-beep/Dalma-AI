# DALMA Database Foundation

## Technology

- PostgreSQL is the primary relational database.
- Prisma is the schema and data-access layer.
- The connection string is supplied only through the server-side `DATABASE_URL` environment variable.

## Initial domain model

- **User** — platform identity, optional unique email and phone number, account status and timestamps.
- **Account** — authentication-provider identity linked to a user. Provider credentials must never be stored as plaintext; `passwordHash` is reserved for a future approved password-auth flow.
- **Project** — user-owned creative or intelligence workspace with lifecycle status and extensible JSON metadata.
- **Character** — project-owned character profile. Structured profile data can later hold approved appearance, voice and continuity metadata; private media assets should be stored in object storage, not embedded in this row.

## Security decisions

- No access tokens, refresh tokens, API keys, OTP codes, or raw passwords are defined as database fields.
- Phone and email are nullable but unique when present. Production identity verification, normalization and recovery rules belong to the authentication phase.
- Authorization must always scope project and character access to the authenticated owner. A database relation alone is not an authorization check.
- Do not log database URLs or personal authentication data.
- Use least-privilege database credentials and encrypted connections in hosted environments.

## Setup and migration workflow

1. Configure a private PostgreSQL instance and set `DATABASE_URL` in the backend runtime environment.
2. Run `npm run db:validate` and `npm run db:generate`.
3. Create and review a development migration with `npm run db:migrate:dev`.
4. Apply committed migrations in deployment with `npm run db:migrate:deploy`.

No migration is included yet because no database target has been configured or verified. Do not run a migration against an unknown or production database.
