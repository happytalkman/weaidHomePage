# WeAid Three-Layer Ontology Context Engine

## Design goal

WeAid models operational knowledge as a governed graph, not as a dashboard-only visualization. The architecture uses a Palantir Foundry-inspired Semantic / Kinetic / Dynamic separation, adapted to WeAid's sovereign and closed-network operating model. This is an architectural reference, not a claim of affiliation or implementation equivalence with Palantir Foundry.

## Three layers

### 1. Semantic — meaning and ontology (TBox)

- Stable IRI identifies every concept.
- Concepts define SERVICE, APPLICATION, HOST, NETWORK_ZONE, POLICY, and PLAYBOOK.
- Directed relations are RDF-like S-P-O triples: subject IRI, predicate, object IRI.
- The predicate is the edge type; concept IRI and source provenance are the identity-bearing link endpoints.
- Semantic data describes what a thing means and what relationships are valid; it is not a live host record.

### 2. Kinetic — operational instances (ABox)

- Inventory assets represent concrete servers, VMs, networks, and applications.
- automation_asset_concept_links maps an asset key to a semantic concept IRI with a typed predicate such as INSTANCE_OF, LOCATED_IN, MANAGED_BY, DEPENDS_ON, or PROVIDES.
- Asset lifecycle status and environment remain operational facts, separate from concept definitions.
- A registry entry or graph edge never grants network access or execution permission.

### 3. Dynamic — policy, action, and state

- Policy nodes represent governed rules and their scope.
- Job nodes represent request/approval lifecycle state and the immutable plan context.
- Edges such as matchesPolicyScope and hasRequestedAction explain why an operational asset is related to a policy or request.
- A graph query is read-only. An APPROVED job is not an executed job; the Ansible Runner is not connected.

## Natural-language query pipeline

1. Authenticated user submits a Korean or English question.
2. Server normalizes text and removes a small set of Korean particles/stop words.
3. A deterministic vocabulary/alias resolver matches known concept labels, concept types, asset keys, predicates, policies, and the requesting user's visible jobs.
4. The resolver returns candidate nodes, S-P-O triples, layer counts, intent classification, and an explanation.
5. D3 force simulation positions nodes. Semantic, Kinetic, and Dynamic are separate visual bands; edges show predicates; selecting a node reveals its IRI/type/detail.
6. The S-P-O explorer lists the same returned triples so graph geometry is not the only source of meaning.

### Current implementation boundary

- API: automation.ontology.contextQuery (authenticated, read-only).
- Resolver: resolveOntologyQuestion in server/db.ts.
- UI: client/src/components/OntologyExplorer.tsx.
- Graph layout: d3-force; d3-force and its type package are direct, lockfile-pinned dependencies.
- Korean support currently uses normalization, a small stop-word/particle list, and hand-authored aliases. This is a first deterministic retrieval layer, not an LLM parser, full Korean morphological analyzer, OWL reasoner, or embedding-based semantic search.
- Query results are bounded (concepts/assets/policies/jobs and 100 triples) to avoid unbounded graph expansion.
- Dynamic layer only reflects persisted policies and job records; it does not dispatch actions.

## D3.js and Three.js rendering plan

The current branch implements the D3 force-directed graph and three visual layer bands. A genuine Three.js WebGL scene is NOT YET IMPLEMENTED. The repository did not contain Three.js or a pinned lockfile entry, so this change deliberately does not pull runtime code from a public CDN or weaken frozen-lockfile CI. The next rendering increment should add a pinned Three.js dependency and regenerate/commit the pnpm lockfile, then render the same graph contract as 3D objects:

- Node: sphere/rounded geometry with layer-specific material.
- Edge: line/tube with predicate label and direction.
- Link: stable endpoint reference plus source/provenance metadata.
- Layer: three spatial planes (Semantic / Kinetic / Dynamic), with camera orbit, zoom, selection, and focus.
- Interaction: click node/edge, inspect S-P-O, expand neighbors, and switch between 2D D3 and 3D Three.js views.

## Security and governance

- The context query is protected by authentication.
- Non-admin users' job context is limited to their own requests.
- Graph reads do not invoke policy approval or execution.
- No arbitrary hostname, shell command, or playbook path is accepted by this query.
- Before using graph context for automation, a separate policy evaluator must produce a deny-by-default decision and immutable plan; human approval and an isolated executor remain separate controls.
