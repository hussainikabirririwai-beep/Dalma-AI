# Backend Dependency Security Notes

**Last reviewed:** 2026-12-22

## Verified remediation

The backend dependency audit initially reported four high-severity findings, including Prisma's transitive configuration dependencies. The backend remains on Prisma ORM 6 to avoid an unreviewed major migration while preserving the current NestJS/Prisma integration.

Applied changes in `backend/package.json`:

- Upgrade `prisma` and `@prisma/client` together to `6.19.3`.
- Override `deepmerge-ts` to `8.0.2` to address the recursive merge stack-exhaustion advisory.
- Override `effect` to `3.22.1` to address the template-literal regular-expression advisory and retain the earlier AsyncLocalStorage fix.

Backend CI run `51123663692` verified Prisma schema validation, Prisma Client generation, TypeScript type-checking, ESLint, unit tests, the high/critical audit gate and the backend build. Its npm audit reports:
- All dependencies: zero high/critical; three moderate.
- Production-only dependencies: zero advisories.

The three remaining moderate findings are in the Nest CLI development toolchain (glob/minimatch transitive dependencies). They do not appear in the production-only dependency graph. They remain visible in CI output and are not silently suppressed.

## CI policy

- Backend CI reports complete and production-only audit inventories.
- Backend CI fails when any high or critical npm advisory is present. This gate passed on Backend CI run `51123663692`.
- Major framework/ORM upgrades are not applied automatically; compatibility must be demonstrated by schema validation, client generation, type-check, tests and build.
- The Prisma transitive overrides are intentional and must be re-reviewed when Prisma is upgraded. Remove them only after the corresponding upstream dependency pins are patched and a clean audit is verified.

## Remaining dependency work

- Maintain the committed `backend/package-lock.json`; Backend CI now uses `npm ci` (PR #14, CI run `51124759786`).
- Review the three moderate development-toolchain advisories and upgrade or override safely when compatible.
- `actions/checkout@v7` and `actions/setup-node@v7` were reviewed and merged after CI compatibility checks passed (PRs #2 and #1).
- The `class-validator` 0.15.1 Dependabot PR remains open because it predates the committed lockfile; refresh and re-run `npm ci` CI before considering it.
