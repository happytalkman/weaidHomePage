# WeAid IT Automation Control Plane

## Current implementation boundary

The current branch provides a dashboard UI, authenticated inventory/ontology/policy/job APIs, admin-only registry/policy writes, durable job requests, immutable approval decisions, and append-only job events. Inventory, ontology, policy, and job records are persisted through Drizzle/MySQL after the included migrations are applied. Inventory assets are explicitly mapped to typed ontology concepts before policy evaluation. It does **not** connect to customer hosts, execute Ansible, collect telemetry, or provide production-grade MFA/SSO approval controls.

Dashboard metrics and the sample Automation Queue remain demo fixtures and are labelled as such. The separate Persistent Job Queue is backed by the job, approval, and event tables.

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

## Three-layer ontology context engine

The UI provides a natural-language context explorer backed by the authenticated `automation.ontology.contextQuery` endpoint. The resolver normalizes Korean text, extracts domain terms, maps Korean infrastructure synonyms to asset types, and joins persisted TBox concepts, S-P-O relations, asset-to-concept links, policy scopes, and requester-visible job records. It returns a typed graph payload with layer-tagged nodes and triples.

- **Semantic:** ontology concepts, IRIs, types, and directed subject-predicate-object relations.
- **Kinetic:** registered infrastructure assets and their governed links to Semantic concepts.
- **Dynamic:** policy scope matches and requester-visible automation jobs/action states. This is contextual visualization only; it does not execute actions.
- **D3.js:** force-directed 2D graph, layer filters, node/edge selection, and an S-P-O triple explorer.
- **Three.js:** WebGL 3D layered scene with node selection, pointer rotation, wheel zoom, and WebGL fallback messaging.

The natural-language resolver is deterministic keyword/synonym matching over persisted records, not an LLM or full RDF/OWL reasoner. It does not yet provide SPARQL, inference closure, embeddings, CQ templates, or multilingual semantic parsing. These are explicit next-stage capabilities.

## Implemented foundation in this branch

- `automation_assets`: asset key, display name, type, environment, network zone, owner, optional trusted-source hostname field, lifecycle status, and metadata. New records start in `DISCOVERED`. Manual registration deliberately does not accept hostnames; a future trusted discovery adapter must populate them.
- `ontology_concepts`: unique IRI, label, typed concept class, and description.
- `ontology_relations`: directed subject-predicate-object links with foreign keys to existing concept IRIs.
- `automation_asset_concept_links`: governed links from an inventory asset to an ontology concept using `INSTANCE_OF`, `LOCATED_IN`, `MANAGED_BY`, `DEPENDS_ON`, or `PROVIDES`.
- `automation.inventory.list` and `automation.ontology.snapshot`: authenticated reads.
- `automation.inventory.register`, `automation.inventory.setStatus`, `automation.ontology.createConcept`, and `automation.ontology.createRelation`: administrator-only writes.
- `automation.policy.list` and `automation.policy.evaluate`: authenticated policy reads/evaluation.
- `automation.policy.create`: administrator-only policy authoring.
- `automation.ontology.linkAsset`: administrator-only inventory-to-ontology mapping; both asset and concept must exist.
- `automation_jobs`: durable request record with idempotency key, immutable plan JSON/hash, policy result, requester, and 24-hour approval expiry.
- `automation_job_approvals`: one approval/rejection decision per job; requester cannot approve their own request.
- `automation_job_events`: append-only request/approval/expiry event history.
- `automation.jobs.request`, `list`, `get`, and `decide`: persisted job lifecycle APIs; non-admin users only see their own requests.
- The UI shows the persisted job queue and allows a different administrator to approve/reject eligible requests.
- The UI displays persisted inventory, ontology, and policy records and reports unavailable database/migrations instead of substituting demo records.
- Migration: `drizzle/0002_weaid_inventory_ontology.sql`; journal entry registered in `drizzle/meta/_journal.json`.

Important: registering an asset does not authorize it for automation. New assets start as `DISCOVERED`; only an administrator can change lifecycle status. The evaluator denies non-`ACTIVE` assets, missing `INSTANCE_OF` mappings, and mismatched ontology concept types; it also denies by default when no policy matches. Policy priority is ascending (lower number first); DENY wins ties. An ALLOW result can create an approval request but never authorizes execution. The immutable job plan stores the resolved ontology context and policy result. Approval is requester/approver separated, expires after 24 hours, and records the immutable plan hash; it still lacks MFA/SSO and enterprise approval delegation. An APPROVED job is not executed. Inventory data is not an execution allowlist, and no host connection is attempted. Database credentials and migration execution must be configured in the deployment environment.

Policy migration: `drizzle/0003_weaid_policy_engine.sql`.
Job/approval migration: `drizzle/0004_weaid_job_approval.sql`.
Asset-to-ontology mapping migration: `drizzle/0005_weaid_asset_ontology_links.sql`.

## Three-layer natural-language ontology context

- `docs/WEAID_ONTOLOGY_3LAYER.md` defines Semantic (TBox), Kinetic (ABox/inventory), and Dynamic (policy/job/action context), plus the S-P-O and Node/Edge/Link model.
- `automation.ontology.contextQuery` provides authenticated, read-only Korean/English lexical context retrieval. It returns graph nodes, S-P-O triples, layer counts, and intent hints; non-admin job visibility is restricted to the request owner.
- `client/src/components/OntologyExplorer.tsx` renders the three layers and S-P-O graph with D3 force layout, edge/node inspection, and layer filters.
- This is an initial dictionary/alias resolver, not full semantic NLU, an OWL reasoner, or an LLM parser. A real Three.js WebGL renderer is not yet implemented; do not load public CDN code in the sovereign deployment. Add a pinned dependency and committed lockfile before the Three.js phase.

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
- Do not accept user-supplied inventory hostnames without server-side allowlist resolution. The current manual registration API omits hostname input entirely.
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
- Apply migrations `0002_weaid_inventory_ontology.sql` through `0005_weaid_asset_ontology_links.sql`, and configure `DATABASE_URL`; add further migrations for execution records and tamper-evident audit storage.
- SSO/OIDC roles for requester, operator, approver, and auditor.
- Secrets manager integration and executor service identity.
- Ansible Runner worker image, pinned Ansible collections, signed playbook source, and approved inventories.
- Network routes from the executor to explicitly approved management endpoints only.
- Monitoring and alerting for queue age, failed jobs, worker health, and rollback failures.

## Current API behavior

- automation.dashboard: returns explicitly labelled demo fixtures.
- automation.inventory.*: authenticated inventory read and admin-only registration backed by MySQL.
- automation.ontology.*: authenticated ontology snapshot and admin-only concept/relation writes backed by MySQL.
- automation.jobs: returns demo job fixtures.
- automation.dryRun: authenticated preview-plan response only; does not execute a process or contact a host.
- automation.approve: admin-gated placeholder that intentionally refuses approval until durable job and approval storage exists.

Do not advertise the current demo metrics as live infrastructure telemetry.