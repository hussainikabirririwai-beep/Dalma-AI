# DALMA Data Lifecycle Policy (Draft)

**Status:** Engineering proposal — retention periods and legal wording require product-owner approval and Nigerian privacy counsel review before public launch.

## Principles

- Collect only data required for an enabled feature.
- Tell users what is collected, why it is needed, whether it is sent to an external provider, and how to request export or deletion.
- Keep user content private by default; authorize every read, download, edit and delete in the backend.
- Do not use prompts, uploads, generated media, voice samples or biometric identifiers for unrelated purposes.
- Do not claim that deleting a database row immediately removes copies from backups or third-party providers.

## Data classes and proposed lifecycle

| Data class | Purpose | Proposed retention / deletion behavior | State |
|---|---|---|---|
| Account identity and verified phone | Sign-in, recovery and account ownership | Retain while account is active; on verified deletion request, disable sessions and begin deletion/anonymization workflow, subject to legally required records | Workflow not implemented |
| OTP challenges and provider references | Complete phone verification and prevent replay | Delete challenges after they have been expired or consumed for at least 24 hours | Daily protected Vercel Cron cleanup implemented; authenticated execution not yet observed |
| OTP resend throttle key | Enforce a race-safe 60-second per-phone resend cooldown across API instances | Delete rows after 24 hours without a request | Atomic upsert, RLS/privilege lockdown and daily protected cleanup implemented; authenticated execution not yet observed |
| Sessions and device records | Keep users signed in and support device revocation | Revoke immediately on logout, device removal, credential reset or account deletion; expire refresh material by policy | Session lifecycle pending |
| Projects, characters, documents and prompts | User-requested workspace features | Keep until user deletes the item or account; deletion must cascade through owned metadata and private assets | Ownership/deletion tests pending |
| Voice samples, voiceprints and reference images | Explicitly consented creative/identity features | Collect only after specific consent; restrict access; support withdrawal and deletion; no voice cloning/identification feature should launch before this lifecycle exists | Feature disabled |
| Generated image, audio and video assets | Deliver user-requested outputs | Keep until user deletes them or a disclosed product retention limit applies; remove derived previews and object versions according to storage lifecycle | Storage not implemented |
| Security and operational logs | Diagnose faults, detect abuse and investigate incidents | Proposed default: 30 days, with tightly controlled longer preservation for documented incidents or legal holds | Retention configuration pending |
| Security/admin audit events | Trace privileged and security-sensitive actions | Proposed default: 12 months, with restricted access and no secrets or raw content | Audit system pending |
| Backups | Restore service after failure | Proposed rolling window: 30 days; deleted data may persist until backup expiry, and restores must reapply deletion records before serving traffic | Backup/restore process pending |
| Billing, credit and payment records | Reconcile charges, refunds, disputes and legal accounting | Retain only the minimum records required by applicable law and dispute obligations; separate financial evidence from user content | Ledger not implemented |

## Export workflow requirements

1. Require recent authentication before exporting sensitive account data.
2. Export only records owned by the verified account.
3. Include user profile, projects, character metadata, documents and media references, and relevant usage/credit history where available.
4. Deliver the archive through a short-lived, single-purpose authorized download.
5. Record export initiation/completion without logging archive contents.
6. Clearly disclose any data held by external providers that cannot be included in a DALMA export.

## Account and content deletion workflow requirements

1. Re-authenticate the user and confirm the exact account or content scope.
2. Immediately revoke active sessions and prevent new authenticated operations.
3. Mark the account/content as pending deletion so it is no longer available to ordinary application queries.
4. Delete or anonymize owned database records and private object-storage assets in a dependency-aware order.
5. Propagate deletion to queued jobs and cancel jobs that have not started where possible.
6. Request deletion from external processors where supported and contractually required; record processor limitations.
7. Preserve only narrowly scoped records required for security, fraud prevention, disputes or legal obligations, with access restrictions and documented purpose.
8. Ensure deletion markers are replayed after backup restoration so deleted data is not silently reintroduced.
9. Notify the user when the request is complete or explain any legally required exception.

## Engineering release gates

- Implement export and deletion APIs with ownership checks and audit events.
- Add cross-account negative tests and idempotent deletion tests.
- Define and configure storage lifecycle and backup expiry.
- Build a deletion queue/retry mechanism for external assets and providers.
- Publish a clear privacy notice and retention schedule after legal review.
- Do not launch voice cloning, voice identification or sensitive media processing until explicit consent, withdrawal and deletion have been tested.

## Open decisions

- Approve exact retention periods and legal holds.
- Confirm whether inactive accounts are ever deleted automatically.
- Confirm processor-specific deletion obligations and regional data-transfer disclosures.
- Confirm the final backup provider, restore procedure and deletion replay design.
