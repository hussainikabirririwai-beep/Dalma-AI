# Phase 1 — Foundation, Architecture & Security

**Status:** In progress  
**Goal:** Establish a secure, testable and maintainable foundation before building user-facing AI features.

## Workstreams

### 1. Repository foundation
- [x] Confirm DALMA GitHub repository and default branch.
- [x] Add project overview and core delivery rule.
- [x] Record the master product blueprint.
- [x] Record architecture and security baselines.
- [ ] Add standard ignore/editor configuration.
- [ ] Add contribution and development workflow guidance.

### 2. Architecture
- [x] Define Flutter client and backend boundary.
- [x] Define backend domain modules.
- [x] Define AI Router and provider adapter boundary.
- [x] Define synchronous and asynchronous request flows.
- [ ] Confirm backend framework and implementation package layout.
- [ ] Confirm database migration and background-job strategy.
- [ ] Record architecture decisions and trade-offs.

### 3. Security and privacy
- [x] Define secret-handling rules.
- [x] Define authorization and resource-ownership requirements.
- [x] Define baseline requirements for uploads, logs and AI/media flows.
- [ ] Select authentication/OTP approach.
- [ ] Define data retention, export and deletion requirements.
- [ ] Define environment and secret-management approach.
- [ ] Complete threat-model review.

### 4. Engineering quality
- [ ] Define linting, formatting and test strategy.
- [ ] Add CI checks for formatting, static analysis and tests.
- [ ] Define structured logging and correlation IDs.
- [ ] Define health/readiness checks.
- [ ] Establish dependency and vulnerability scanning.

## Acceptance criteria

Phase 1 is complete only when:
1. The approved architecture and technology choices are recorded.
2. Client, backend, database, queue and provider boundaries are explicit.
3. The security baseline and threat model have been reviewed.
4. Repository conventions and automated quality checks are in place.
5. A minimal Flutter and backend skeleton can be built and tested from a clean checkout.
6. No secrets are committed, and environment setup is documented.
7. The team can explain how a request is authenticated, authorized, routed, metered, logged and returned.

## Next implementation sequence

1. Confirm and record the backend framework and tooling.
2. Add repository hygiene and CI configuration.
3. Scaffold backend modules and configuration validation.
4. Scaffold Flutter app structure and theme tokens.
5. Add automated checks and verify both projects from a clean environment.

No production provider credentials, paid generation calls or payment processing are required to complete this phase.
