# Contributing to DALMA

Thank you for helping improve DALMA. This guide describes the minimum workflow for changes in this repository.

## Before changing code

1. Read the relevant sections of `docs/MASTER_BLUEPRINT.md`, `docs/ARCHITECTURE.md` and `docs/SECURITY_BASELINE.md`.
2. Keep changes within the active delivery phase unless a prerequisite fix is required.
3. Never commit API keys, passwords, OTP values, private user data, signing keys or production connection strings.
4. Prefer small, reviewable commits with a clear purpose.

## Backend changes

From the `backend/` directory, install dependencies and run the checks relevant to your change:

```sh
npm install
npm run db:validate
npm run db:generate
npm run typecheck
npm run lint
npm test -- --runInBand
npm run build
```

Database migrations must be reviewed and committed as source files. Do not apply migrations to a production database from a development workflow.

## Flutter changes

Use the Flutter SDK version declared by the project CI workflow. Run formatting, static analysis and tests before merging:

```sh
dart format --set-exit-if-changed .
flutter analyze
flutter test
```

## API and provider integration rule

A feature is not complete merely because a request can be sent. Verify the complete **Request → Provider → Response** path, including provider failures, timeouts, validation, authorization and safe error handling. Never claim a live integration works until it has been exercised with valid, authorized credentials.

## Security and privacy review

For changes involving identity, sessions, uploads, AI/media providers, voice data, credits or administration:

- Check authentication, resource ownership and backend authorization.
- Validate all untrusted input and provider responses.
- Apply rate limits and idempotency where appropriate.
- Redact secrets and sensitive data from logs.
- Add tests for abuse cases and cross-account access.
- Obtain explicit consent for voice cloning or voice identification features.

## Pull request checklist

- [ ] Scope and rationale are clear.
- [ ] Tests cover the changed behavior.
- [ ] Type checking, linting and build pass.
- [ ] No secrets or private data are included.
- [ ] Documentation and environment examples are updated.
- [ ] Database and API compatibility impacts are described.
