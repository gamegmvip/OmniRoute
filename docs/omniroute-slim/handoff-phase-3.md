# OmniRoute Slim Handoff: Phase 3

Phase 2 disabled removed runtime/API entry points and no-oped removed hot-path hooks. Phase 3 should
clean documentation, OpenAPI, generated CLI references, route/security metadata, and remaining
public descriptions so the product no longer advertises removed capabilities.

## Hard Constraint: No Local Generation

The user explicitly instructed on 2026-07-02: do not generate locally, and do not do local
generation in later phases.

Do not run local commands that create build/generated artifacts in this workspace, including:

- `npm run build`
- `npm run prebuild:docs`
- `npm run build:cli-api`
- OpenAPI/generated CLI generation commands

Use non-emitting local checks only. If Phase 3 needs generated artifacts, either:

- edit source docs/OpenAPI by hand where safe and leave generated artifacts for CI/remote
  generation, or
- ask the user for an explicit environment where generation is allowed.

Record any skipped generation gate as deferred because of this constraint.

## Current State

Completed in Phase 2:

- Added `src/app/api/_removedFeature.ts`.
- Converted 258 removed feature route files under `src/app/api/**` and `src/app/a2a/**` to 410
  `feature_removed` responses.
- Kept retained `/v1` model endpoints untouched.
- Disabled removed runtime startup initialization in `src/server-init.ts` and
  `src/instrumentation-node.ts`.
- Removed compression, skills, memory extraction, plugin error hooks, and web-search fallback
  execution from `open-sse/handlers/chatCore.ts`.
- No-oped supporting chatCore hook modules for plugins, compression telemetry, context telemetry,
  gamification, and memory/skills injection.

Validation already run:

- `npm run typecheck:core`: passed.
- `npm run lint`: passed with existing warnings only.
- Core endpoint diff guard: no output.
- `chatCore.ts` removed-runtime symbol scan: no output.

Local build status:

- A local `npm run build` attempt was stopped after the user requested no local generation.
- `.build/next` and `.build/next-build-profile` were removed.
- Build must be treated as not locally executed, not as passed.

## Phase 3 Goals

1. Clean public docs and product references for removed capabilities.
2. Update OpenAPI source so removed endpoints are no longer documented and retained endpoints remain
   documented.
3. Clean generated CLI command registration expectations without locally regenerating artifacts.
4. Clean authz/access-scope/route metadata that still references removed runtime surfaces.
5. Preserve provider management, combo routing, proxy config, usage/logs, security/resilience,
   providerModel/model alias/upstream model mapping, model-chain fallback, route explain, and
   upstream keyword skip design requirements.

## Suggested Non-Generating Checks

Use scans that do not write build outputs:

```bash
npm run typecheck:core
npm run lint
git diff --name-only | rg '^src/app/api/v1/(chat/completions|responses|models|embeddings|images|audio|videos|music|moderations|rerank|messages|completions)'
rg -n 'mcp|a2a|agent-skills|omni-skills|plugins|compression|webhooks|evals|files|batches|search|tunnels|mitm|traffic-inspector' docs README.md bin src/app/docs src/shared/constants src/server
rg -n 'removedFeatureResponse|feature_removed' src/app/api src/app/a2a
```

Do not run `npm run build`, `npm run prebuild:docs`, or `npm run build:cli-api` locally.

## Phase 3 Work Plan

### Documentation

- Remove or mark unavailable references to MCP, A2A, agents, Skills, plugins, cloud agents,
  compression/context studio, webhooks, evals, files, batches, search, tunnels, MITM, traffic
  inspector, embedded services, relay deploy, gamification, memory studio, translator/playground,
  and CLI-agent surfaces.
- Preserve docs for core model API, provider management, combo routing, proxy config, usage/logs,
  security/resilience, route explain, providerModel/model alias/upstream mapping, and upstream
  keyword skip.

### OpenAPI and CLI

- Update `docs/openapi.yaml` source to remove deleted endpoints and keep retained model-call
  endpoints.
- Do not locally regenerate `src/app/docs/lib/openapi.generated.ts` or
  `bin/cli/api-commands/*` under the current constraint.
- Add a clear Phase 3 note listing which generated artifacts are stale and require CI/remote
  regeneration.
- Verify generated command registration does not newly expose removed capabilities by source scan.

### Authz and Route Metadata

- Scan route guard/security-tier/access-scope constants for removed routes.
- Remove removed surfaces from route metadata only where doing so does not affect retained provider,
  combo, proxy, usage/log, OAuth, or core model API paths.

### Remaining Runtime Cleanup

- Avoid deleting historical DB migrations in Phase 3.
- Before deleting DB modules or `localDb.ts` re-exports, prove consumer count is zero.
- Keep provider OAuth/model sync paths separate from removed cloud-agent/CLI import surfaces.

## Risks

- OpenAPI/generated CLI can drift because local generation is now prohibited. Record this explicitly
  and prefer CI/remote generation for final acceptance.
- Some removed route files still exist as 410 handlers. This is intentional for Phase 2; Phase 3 can
  decide whether final behavior should remain 410 or become unregistered/404.
- Build has not passed under the active no-local-generation constraint.
- `.source/dynamic.ts` and `.source/source.config.mjs` may appear modified after docs/build tooling
  touches them; do not stage them unless there is a real content diff required by Phase 3.

## Phase 3 Exit Criteria

- Progress doc and next handoff doc are updated.
- No local generation commands were run.
- Non-generating checks pass or have documented failures.
- Source docs/OpenAPI/CLI metadata no longer intentionally advertise deleted runtime features.
- Retained core model endpoints are still untouched by Phase 3 changes unless the change explicitly
  improves their retained behavior.
