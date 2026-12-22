# DALMA
## Professional AI Creative & Intelligence Platform

DALMA is a cross-platform AI product for Android and iOS, built with Flutter and a secure backend. It brings conversational AI, creative generation, research, document tools and project-based workflows into one coherent platform.

> **Product rule:** An AI/API feature is not complete until its full **Request → Provider → Response** path has been implemented, tested and verified.

## Product scope

- AI Chat and conversation history
- Image, audio and video generation
- Projects, reusable characters and creative continuity
- Voice features, including consent-based voice cloning and voice identification
- Documents, research, study and coding assistance
- Credits, usage records and transparent billing
- Administration, moderation and operational controls
- Light and dark themes

## Technology direction

| Area | Initial direction |
|---|---|
| Mobile client | Flutter (Android and iOS) |
| Backend API | TypeScript / Node.js service |
| AI integration | Server-side provider adapters behind an AI Router |
| Primary database | PostgreSQL |
| Cache / jobs | Redis and background workers where required |
| File storage | Private object storage with signed access |
| Delivery | CI checks first; deployment environments added after the foundation is verified |

The specific framework, hosting provider and AI providers are intentionally adapter-based so they can be selected or changed without rewriting product features.

## Repository map

- `docs/MASTER_BLUEPRINT.md` — product scope and delivery principles
- `docs/ARCHITECTURE.md` — system components and request flows
- `docs/SECURITY_BASELINE.md` — minimum security requirements
- `docs/PHASE_1_PLAN.md` — Phase 1 deliverables and acceptance criteria
- `docs/DECISIONS.md` — recorded technical decisions and open choices

## Development principles

1. Build phase by phase; do not skip foundation and security work.
2. Keep provider API keys and privileged secrets on the server only.
3. Use provider adapters; do not couple the mobile app to one AI vendor.
4. Track usage and credits on the backend, never trust client-submitted balances.
5. Verify real provider request, response, errors, timeouts and usage before calling an integration complete.
6. Design for privacy, consent, accessibility, maintainability and clear user feedback.
7. Do not ship mock responses as if they were real AI results.

## Current status

**Phase 1 — Foundation, Architecture & Security: in progress.**

This repository currently contains the project foundation and planning documents. Runtime features will be added after the architecture and security baseline are established and verified.

## Getting started

Implementation setup instructions will be added with the first application and backend scaffolds. Never commit `.env` files, API keys, access tokens, signing keys or production credentials.
