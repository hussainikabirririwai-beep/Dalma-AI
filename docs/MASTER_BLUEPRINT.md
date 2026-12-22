# DALMA — Master Product Blueprint

**Product name:** DALMA — Professional AI Creative & Intelligence Platform  
**Platforms:** Android and iOS  
**Client:** Flutter  
**Status:** Phase 1 foundation

## 1. Product vision

Create one reliable, professional platform where people can communicate with AI, create media, manage creative projects, research and study, work with documents and use practical intelligence tools. The product should feel like one connected workspace rather than a collection of disconnected demos.

## 2. Core product areas

### 2.1 AI Chat
- Text conversations with conversation history.
- Clear loading, retry, cancellation and error states.
- Attachments and multimodal input as supported by the selected providers.
- Conversation organization and user-controlled deletion.

### 2.2 Creator Studio
- Image generation and image editing.
- Audio generation and audio processing.
- Video generation from text, images, multiple images, scripts and approved references.
- Scene/shot planning, subtitles, narration, sound and export settings.
- Project-level continuity for characters, locations, props, lighting and other creative references.
- Voice identification and voice cloning only with documented authorization and appropriate consent.

### 2.3 Projects & Characters
- Reusable projects, characters, environments and reference assets.
- Version history for important creative settings.
- Explicit controls for what is remembered, reused or deleted.
- Avoid silently changing established character or environment details.

### 2.4 Documents, Research, Study & Coding
- Document upload, extraction and summarization.
- Research workflows with source references where available.
- Study assistance and structured learning.
- Coding assistance with clear distinction between suggested code and executed/tested code.

### 2.5 Credits & Usage
- Server-authoritative credit balance and ledger.
- Usage estimates before expensive generation where possible.
- Record provider, model, operation, units, cost estimate, final charge and status.
- Idempotent charge/refund handling to prevent duplicate deductions.
- Clear transaction history and dispute/support path.

### 2.6 Administration
- Role-based administrative access.
- User support and account controls.
- Provider health, usage, error and cost monitoring.
- Audit records for privileged actions.
- Moderation and abuse response tools.

## 3. Product-wide quality requirements

- Android and iOS support from a shared Flutter codebase.
- Professional, responsive interface with light and dark themes.
- Consistent navigation, accessible controls and readable states.
- Secure authentication and session management.
- Privacy by design and transparent data controls.
- Graceful handling of provider rate limits, outages, timeouts and rejected requests.
- Observability without logging secrets or unnecessary sensitive content.

## 4. DALMA visual identity

- Deep Blue: primary brand foundation.
- Emerald Green: actions and AI activity.
- Gold: restrained highlights.
- Cream: light-mode background.
- Dark Navy / Black: dark-mode background.
- Maroon: primarily cinematic and video-focused surfaces.
- Red: warnings and errors only.

The interface should be premium, professional and creative, while remaining clear and uncluttered.

## 5. Architecture rules

1. Flutter communicates with DALMA backend APIs; it does not call privileged AI providers directly.
2. The backend authenticates and authorizes every protected operation.
3. An AI Router selects an eligible provider/model using explicit policy and capability data.
4. Provider-specific behavior is isolated behind adapters.
5. Every integration follows **Request → Provider → Response**, including validation, timeout, error mapping and usage capture.
6. Asynchronous media jobs use durable job records and status transitions; the client must not assume a job succeeded because it was submitted.
7. PostgreSQL is authoritative for users, projects, jobs, credit ledger and audit records.
8. Files are stored privately and delivered through scoped, expiring access.
9. The client is never trusted to set prices, balances, roles, provider credentials or job completion status.

## 6. Delivery phases

| Phase | Focus |
|---|---|
| 1 | Foundation, Architecture & Security |
| 2 | Account, Authentication, AI Chat & Memory |
| 3 | Documents, Research, Study & Coding |
| 4 | Creator Studio: Image & Audio |
| 5 | Creator Studio: Video, Projects, Characters & Continuity |
| 6 | Credits, Usage, Billing & Subscriptions |
| 7 | Administration, Moderation & Operational Intelligence |
| 8 | Hardening, Testing, Release & Growth |

Phases may be split into smaller implementation milestones. A phase is not complete until its acceptance criteria and tests pass.

## 7. Definition of done for an AI feature

A feature is not marked complete until all applicable items are verified:

- Request contract and input validation.
- Authentication, authorization and quota checks.
- Provider adapter and secure server-side credentials.
- Successful real provider request and response.
- Timeout, retry and provider-error behavior.
- Output validation and safe delivery/storage.
- Usage metering and credit accounting where applicable.
- Logs/metrics that support debugging without exposing secrets.
- Automated tests and a documented manual verification path.
- User-facing loading, success, failure and retry states.

## 8. Explicitly out of scope for Phase 1

- Production AI generation and provider API calls.
- Charging real users or processing payments.
- Production authentication provider configuration.
- Public launch or production data migration.
- Claiming any feature works before end-to-end verification.
