# DALMA System Architecture

## 1. High-level system

```text
Flutter App (Android / iOS)
        |
        | HTTPS / authenticated API
        v
DALMA Backend API
  |       |        |         |
  |       |        |         +--> Private File / Object Storage
  |       |        +------------> PostgreSQL (system of record)
  |       +---------------------> Supabase Queues (pgmq, durable messages)
  |                                  |
  |                                  +--> Worker / Edge Function consumer
  |
  +--> Authentication & Authorization
  |
  +--> Domain Services
  |      Chat / Projects / Media Jobs / Documents
  |      Credits & Usage / Admin / Audit
  |
  +--> AI Router
          |
          +--> Provider Adapter A
          +--> Provider Adapter B
          +--> Provider Adapter N
```

The diagram is logical, not a final deployment topology. Services may begin in a modular backend and be separated only when scale, reliability or team boundaries justify it. The initial durable queue decision is Supabase Queues (pgmq); Redis is not a Phase 1 dependency.

## 2. Client responsibilities

The Flutter application is responsible for:
- Presentation, navigation, accessibility and theme.
- Input collection and client-side convenience validation.
- Secure session handling using platform-appropriate secure storage.
- Upload progress and media-job status presentation.
- Displaying server-authoritative account, usage and job states.

The client must not:
- Contain AI provider secrets or privileged backend credentials.
- Decide authoritative credit balances, prices, roles or entitlements.
- Mark a provider job successful without a verified backend result.
- Access another user's resources by changing an identifier.

## 3. Backend modules

Start with a modular monolith and enforce clear internal boundaries.

| Module | Responsibility |
|---|---|
| Identity | Users, sessions, verification and recovery |
| Access | Authorization, roles and entitlements |
| Chat | Conversations, messages and model orchestration |
| Projects | Projects, characters, environments and references |
| Media Jobs | Image/audio/video task lifecycle and output references |
| Documents | Upload metadata, extraction and processing |
| Research | Research tasks, citations and source records |
| AI Router | Capability routing, provider selection and fallback policy |
| Provider Adapters | Vendor-specific request/response translation |
| Credits | Ledger, reservations, charges and refunds |
| Usage | Metering, quotas, cost and performance records |
| Administration | Operational and support controls |
| Audit | Security-sensitive and privileged event records |

## 4. AI Router contract

The router should accept a normalized internal request and return a normalized result or a typed failure. It should not expose vendor-specific request structures to product modules.

Conceptual request fields:
- `operation`: chat, image, audio, video, transcription, etc.
- `input`: validated operation-specific payload.
- `constraints`: duration, dimensions, quality, language or other supported constraints.
- `user_context`: server-verified user and entitlement context.
- `idempotency_key`: unique key for safe submission where applicable.
- `trace_id`: request correlation identifier.

Conceptual response fields:
- `status`: completed, accepted/pending or failed.
- `provider` and `model`: selected provider/model identifiers.
- `output`: normalized text or private asset references.
- `usage`: provider usage and metering data when supplied.
- `provider_request_id`: safe correlation reference where available.
- `error`: normalized code, safe message and retryability when failed.

Never return API keys, private provider headers, internal stack traces or sensitive infrastructure details.

## 5. Synchronous and asynchronous flows

### Synchronous operation
1. Client submits a request to DALMA API.
2. Backend authenticates, authorizes and validates.
3. Backend checks quota and reserves usage/credits if needed.
4. AI Router selects an adapter and sends the provider request.
5. Adapter normalizes response or error.
6. Backend validates output, records usage and finalizes the ledger.
7. Backend returns a normalized response to the client.

### Asynchronous media operation
1. Client submits a media request with an idempotency key.
2. Backend validates access, quota and request.
3. Backend creates a durable job record and reserves the required credits in PostgreSQL.
4. Backend enqueues only the job ID, operation type and message schema version in Supabase Queues (pgmq).
5. A trusted worker consumes the message with a visibility timeout and dispatches through the AI Router/provider adapter.
6. The worker records provider task IDs and transitions job state; long-running provider work is polled or completed by callback rather than holding a queue message open indefinitely.
7. Backend validates/stores output and finalizes usage/credits; the message is acknowledged only after the durable state transition succeeds.
8. Client reads job status and receives an authorized output link when ready.

Suggested job states: `queued`, `processing`, `succeeded`, `failed`, `cancelled`. State transitions must be validated and auditable.

## 6. Data domains

Initial logical entities:
- User, Session, DeviceSession, Role, Entitlement
- Conversation, Message, Attachment
- Project, Character, Environment, ReferenceAsset
- MediaJob, MediaOutput
- Document, DocumentVersion, ProcessingTask
- CreditAccount, CreditLedgerEntry, UsageRecord
- Provider, ModelCapability, ProviderHealth
- AuditEvent

Use stable IDs, ownership checks, timestamps and explicit lifecycle states. Exact schema design is a Phase 1/2 implementation decision and must be documented before migrations are applied.

## 7. Reliability and observability

- Apply request timeouts and bounded retries only where safe.
- Use idempotency for operations that can create jobs or move credits.
- Use dead-letter handling for jobs that repeatedly fail.
- Track request IDs across client, backend, worker and provider adapter.
- Measure latency, success/error rate, queue age, provider health and usage.
- Redact tokens, secrets, personal data and sensitive prompts from logs by default.
- Never treat provider acceptance as proof that the final media output exists.

## 8. Technology decisions to validate

- Backend framework and module structure.
- PostgreSQL hosting and migration tool.
- Supabase Queues (pgmq) is the initial durable queue; worker runtime, scheduling and dead-letter/archive policy require a technical spike.
- Object storage provider and private-access strategy.
- Authentication and SMS/OTP provider.
- AI provider choices by capability and region.
- Deployment, secrets management and monitoring providers.

These choices should be confirmed using a small technical spike and operational constraints before production implementation.
