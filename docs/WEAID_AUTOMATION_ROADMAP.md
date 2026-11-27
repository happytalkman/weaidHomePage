# WeAid IT Automation Control Plane

## Current implementation boundary

The current branch provides a dashboard UI and a protected, non-executing preview API. It does **not** connect to customer hosts, execute Ansible, persist job history, collect telemetry, or provide a production approval workflow.

The dashboard values and queue rows are demo fixtures and are labelled as such in the UI and API response.

## Request lifecycle target

1. A user submits an automation request.
2. WeAid resolves the request against an authoritative asset inventory.
3. Ontology resolution maps services, hosts, dependencies, ownership, environment, and policy.
4. Policy evaluation produces an immutable execution plan.
5. A privileged approver reviews the plan, target scope, change window, and rollback plan.
6. An isolated executor runs an approved, signed playbook against a constrained inventory.
7. Post-checks verify service health and configuration drift.
8. The system records an append-only audit event and job result.
9. A failed post-check may trigger a separately approved rollback plan.

## Required production components

- **Inventory provider:** asset IDs, host groups, environment labels, ownership, network zone, OS and agent connectivity.
- **Ontology service:** Service, Application, Host, NetworkZone, Playbook, Policy, ChangeRequest, Execution, and Evidence entities with typed relations.
- **Policy engine:** deny-by-default rules, environment/host allowlists, maintenance windows, approval thresholds, command restrictions, and separation of duties.
- **Job store:** durable job state machine, idempotency key, lease/lock, retries, cancellation, and event history.
- **Approval service:** authenticated approver identity, MFA/SSO, immutable plan hash, expiry, and explicit approve/reject decision.
- **Executor:** isolated Ansible Runner worker, ephemeral credentials, restricted network egress, signed playbook repository, concurrency limits, and timeouts.
- **Audit store:** append-only records for request, plan hash, approver, executor, target set, start/end time, exit status, changed resources, evidence, and rollback.
- **Telemetry adapters:** monitoring sources with source timestamp, freshness, and data-quality indicators.

## Security requirements before enabling execution

- Never expose an arbitrary shell command or arbitrary playbook path through a public API.
- Do not accept user-supplied inventory hostnames without server-side allowlist resolution.
- Store credentials in a secrets manager; never in source control, job payloads, or logs.
- Require administrator approval for production changes and enforce separation of requester and approver.
- Use a dedicated executor identity with least privilege and explicit network segmentation.
- Make dry-run and live execution distinct API operations and UI states.
- Require a verified rollback strategy for high-risk changes.
- Record structured, tamper-evident audit events.
- Add rate limits, request idempotency, execution timeouts, and kill-switch controls.

## Suggested job state machine

 DRAFT -> VALIDATING -> PREVIEW_READY -> AWAITING_APPROVAL -> APPROVED -> QUEUED -> RUNNING -> VERIFYING -> SUCCEEDED

Failure paths:
- VALIDATING -> REJECTED
- AWAITING_APPROVAL -> REJECTED | EXPIRED
- RUNNING -> FAILED
- VERIFYING -> ROLLBACK_REQUIRED
- ROLLBACK_REQUIRED -> ROLLING_BACK -> ROLLED_BACK | ROLLBACK_FAILED

Every transition must be server-side validated and audited. The browser must never be the authority for approval or execution state.

## Deployment prerequisites

Before production rollout, configure and verify:
- Database migrations for inventory, change requests, jobs, approvals, execution events, and audit records.
- SSO/OIDC roles for requester, operator, approver, and auditor.
- Secrets manager integration and executor service identity.
- Ansible Runner worker image, pinned Ansible collections, signed playbook source, and approved inventories.
- Network routes from the executor to explicitly approved management endpoints only.
- Monitoring and alerting for queue age, failed jobs, worker health, and rollback failures.

## Current API behavior

- automation.dashboard: returns explicitly labelled demo fixtures.
- automation.jobs: returns demo job fixtures.
- automation.dryRun: authenticated preview-plan response only; does not execute a process or contact a host.
- automation.approve: admin-gated placeholder that intentionally refuses approval until durable job and approval storage exists.

Do not advertise the current demo metrics as live infrastructure telemetry.