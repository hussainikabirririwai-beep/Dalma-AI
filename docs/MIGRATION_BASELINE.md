# DALMA Database Migration Baseline

## Current verified state

The hosted Supabase project was provisioned through the Supabase migration runner. Its recorded migration history currently contains:

- `20261222162940 dalma_initial_core_schema`
- `20261222163702 enable_rls_on_core_tables`
- `20261222172529 revoke_public_client_access_core_tables`
- `20261222172813 create_otp_request_throttle`
- `20261222173242 align_otp_throttle_timestamp_precision`

The hosted database has `supabase_migrations.schema_migrations`, but a read-only catalog check confirmed that `public._prisma_migrations` does not exist.

The repository also contains Prisma migration files under `backend/prisma/migrations`. The initial Prisma migration folder is named `20261222150000_dalma_initial_core_schema`, while the Supabase migration ledger records the corresponding initial schema as `20261222162940_dalma_initial_core_schema`. These are separate migration ledgers; the timestamp difference must be preserved and explicitly reconciled rather than silently treated as the same Prisma migration record.

The throttle timestamp precision was explicitly aligned to `timestamp(3)` and verified against the Prisma `DateTime` model. The initial Prisma migration includes the `OtpChallenge` table, so a later duplicate `add_otp_challenge` migration was removed to prevent a fresh migration sequence from creating that table twice.

## Important safety rule

**Do not run `prisma migrate deploy` against the hosted DALMA database yet.** Prisma would not know that the Supabase migration runner has already created the schema, because the Prisma migration history table is absent. Running deploy without a baseline could attempt to recreate existing types, tables, indexes or constraints.

CI currently runs `prisma validate` and `prisma generate`; it does not run `prisma migrate deploy` against the hosted database.

## Connection requirements

The backend runtime uses the Supabase transaction pooler for application queries. Prisma migration-engine operations must use a migration-compatible direct connection or the Supabase **Session Pooler on port 5432**. Do not use the **Transaction Pooler on port 6543** or a URL with `pgbouncer=true`. The guarded workflow rejects port 6543 / `pgbouncer=true` while allowing a Session Pooler URL on port 5432. The current deployment has a runtime `DATABASE_URL`; a separately verified migration connection and controlled migration runner have not yet been established.

Do not copy the production password into source control, chat, build logs or Flutter. Configure any migration connection only in an access-controlled secret store, and scope it to the migration job that needs it.

## Read-only schema comparison (2026-12-22)

A live catalog comparison was performed against the committed initial Prisma migration and the OTP throttle migration. The following were confirmed:

- All six application tables and their columns are present.
- Column data types, nullability, defaults and millisecond timestamp precision match the Prisma model.
- Both enum types and their values match.
- The expected primary/unique/index definitions are present.
- All three foreign keys have the expected CASCADE delete/update actions.
- RLS is enabled on all six tables.
- The OTP throttle table's `lastRequestedAt` is `timestamp(3)`.

This is a read-only catalog comparison, not a Prisma migration-engine diff. It does not create the missing Prisma migration history table and does not authorize running deployment migrations.

## Required reconciliation procedure

Before the first Prisma-managed deployment migration:

1. Compare the live database with every committed Prisma migration: enums, columns, nullability, timestamp precision, defaults, primary/unique keys, indexes, foreign keys, RLS flags, grants and default privileges.
2. Resolve any drift by reviewing the live schema and migration SQL; do not mark a migration as applied merely because table names match.
3. Use a trusted, access-controlled environment with the correct migration-compatible database connection. Never paste credentials into chat, commit them, or put them in Flutter.
4. After exact equivalence is demonstrated, use Prisma's supported `prisma migrate resolve --applied <migration-name>` operation for the already-applied Prisma baseline migrations, in chronological order. This records migration state without re-running their SQL.
5. Verify Prisma's migration status and perform a non-destructive schema diff before allowing any new migration to deploy.
6. From that point onward, use one agreed migration runner consistently. Do not apply the same schema change independently through both Supabase and Prisma migration runners.

## Open items

- Complete a Prisma migration-engine diff using a secure migration-compatible connection; the read-only catalog comparison above is not a substitute.
- Confirm the RLS and grants migrations exactly match the hosted database.
- Decide who owns production migration execution and how its credentials are supplied securely.
- Add a staging database rehearsal for baseline reconciliation and rollback before production deployment.

## Guarded GitHub Actions baseline runner

The repository now includes `.github/workflows/prisma-production-baseline.yml`. It is manual-only and runs only from `main`. It requires three explicit operator confirmations: staging rehearsal completed, a recent restorable backup verified, and the production schema independently reviewed. These are operator attestations; GitHub Actions does not independently inspect a staging environment or prove that a backup can be restored. Before writing Prisma migration metadata, it:

1. Requires the GitHub Actions secret `DALMA_MIGRATION_DATABASE_URL`.
2. Rejects the Supabase transaction pooler (port 6543 or `pgbouncer=true`) while allowing a migration-compatible direct connection or Session Pooler on port 5432.
3. Runs Prisma's schema diff and requires no schema changes.
4. Verifies RLS is enabled on all six core tables and that `anon` and `authenticated` have no direct SELECT/INSERT/UPDATE/DELETE privileges.
5. Generates the Prisma Client, then checks the existing `_prisma_migrations` records before using `prisma migrate resolve --applied` for each of the five committed migrations. It does not execute migration SQL. Existing successful records are skipped; incomplete or rolled-back records stop the workflow. A partial run can be safely resumed after investigation.

### Operator prerequisites

- Complete the required staging rehearsal and production approval first. The workflow inputs are explicit operator attestations, not automated evidence of rehearsal or backup restoration.
- Add `DALMA_MIGRATION_DATABASE_URL` as a protected GitHub Actions secret. Use a migration-compatible direct/session connection; never use the transaction pooler URL.
- Run **Actions → Prisma Production Baseline → Run workflow** from `main`, and select `yes` only after reviewing the target project and approval.
- Confirm the run ends successfully and `prisma migrate status` reports the expected baseline.

The workflow is deliberately not run automatically and does not execute migration SQL or create, alter or drop application tables. The preflight schema and access checks run before any migration-history write. If a later `migrate resolve` operation fails, earlier successful history records may already exist; the workflow checks for those records on a retry and skips them. Investigate any incomplete or rolled-back record rather than attempting an automatic repair.
