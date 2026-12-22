# DALMA Backend

NestJS + TypeScript API foundation for DALMA.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL when database-backed features are enabled

## Local setup

1. Copy `.env.example` to `.env`.
2. Review the port, API prefix and CORS origins.
3. Install the exact reviewed dependency graph with `npm ci`.
4. Start the development server with `npm run start:dev`.

## Health endpoints

- `GET /api/v1/health` — liveness only; confirms the API process is responding.
- `GET /api/v1/health/ready` — readiness; returns HTTP 503 until a configured PostgreSQL database responds to a lightweight query.

The readiness endpoint does not expose database URLs, credentials, exception messages or infrastructure details.

## Database foundation

The initial PostgreSQL schema is in `prisma/schema.prisma`. The global `DatabaseModule` exposes `DatabaseService` (Prisma Client). The backend can start before a database URL is configured so non-database routes remain available; database-backed operations must not be enabled until a valid `DATABASE_URL` is supplied and connectivity is verified.

See [Database Access Boundary](../docs/DATABASE_ACCESS_BOUNDARY.md) and [Migration Baseline](../docs/MIGRATION_BASELINE.md) for the schema access model and safe migration workflow.

## Security foundation

- Helmet security headers
- Explicit CORS allow-list
- Global request validation and rejection of unknown fields
- Global rate limiting
- Environment-based configuration validation
- Database credentials and AI provider secrets remain server-side

Authentication, AI provider integrations and credit accounting are not marked complete. Never commit a real `.env` file or provider credentials.
