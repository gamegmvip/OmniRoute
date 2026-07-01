# OmniRoute Slim Handoff: Phase 2

Date: 2026-07-02
Current branch: `codex/slim-phase-0-inventory`

## Starting Point

Phase 1 is complete as a visible-entry convergence phase. Dashboard navigation, direct Dashboard
pages, Analytics tabs, embedded-service Dashboard proxying, and CLI command registration have been
trimmed toward the slim product shape.

Read first:

- `目标.md`
- `docs/omniroute-slim/phase-0-inventory.md`
- `docs/omniroute-slim/phase-1-progress.md`

## Current Validation State

Passing:

- `npm run typecheck:core`
- `npm run lint` with 0 errors and 4088 warnings
- `node --check bin/cli/api-commands/videos.mjs`
- `node --check bin/cli/api-commands/music.mjs`
- `node --check bin/cli/api-commands/images.mjs`
- `node --check bin/cli/commands/setup.mjs`

Failing:

- `npm run build`
  - Fails before final compilation with Windows EPERM errors scanning protected user-directory
    junctions such as `C:\Users\Administrator\Application Data` and
    `C:\Users\Administrator\AppData\Local\Application Data`.
  - The same failure occurred in sandbox and outside sandbox with the approved build prefix.
  - Treat this as an environment/tracing blocker to investigate early in Phase 2 or before final
    acceptance.

## Phase 2 Goal

Move from visible-entry convergence to runtime/API entry convergence:

1. Disable or remove runtime API routes for removed capabilities.
2. Keep all retained `/v1/*` model-call endpoints working.
3. Remove background workers, schedulers, transports, bridge routes, and service startup paths for
   removed modules.
4. Begin safe settings/schema/i18n cleanup where references are no longer consumed.
5. Preserve migrations until a later DB/schema compaction decision.

## Must Preserve

Do not break:

- `/v1/chat/completions`
- `/v1/responses`
- `/v1/models`
- `/v1/embeddings`
- `/v1/images/generations`
- `/v1/images/edits`
- `/v1/audio/speech`
- `/v1/audio/transcriptions`
- `/v1/videos/generations`
- `/v1/music/generations`
- `/v1/moderations`
- `/v1/rerank`
- provider connection CRUD, OAuth/API-key credential storage, provider testing, and model sync
- combo CRUD/test/reorder and model/provider/account fallback
- ordinary outbound proxy configuration and resolution
- usage/logs/security audit and resilience settings
- model alias / upstream model mapping / provider fallback order
- route explanation and future upstream keyword-skip work

## Recommended Phase 2 Work

### Runtime/API Route Shutdown

Start by inventorying and then disabling API routes for removed capabilities:

- MCP/A2A/agents/skills/plugins/cloud agents
- agent bridge and traffic inspector APIs
- webhooks
- evals
- compression/context routes
- files and batches
- search API, except any retained rerank/model-call behavior
- tunnels and MITM/TPROXY
- embedded service lifecycle, logs, and install APIs
- gamification/profile/token-sharing APIs

Use route-level 404/410 or explicit unavailable responses first, then remove implementation modules
after references are gone.

### Build Failure Investigation

Investigate why `npm run build` scans protected Windows junctions under `C:\Users\Administrator`.
Likely areas to check:

- Next output file tracing configuration.
- Any imported server code that derives glob roots from `os.homedir()`.
- Generated `.source`/MDX build scripts.
- Symlink/junction handling around `node_modules/@omniroute/open-sse`.

Do not mark Phase 2 complete until build either passes or has a documented upstream/environment
blocker with a reproducible workaround.

### Settings And Schema Cleanup

Clean visible settings content by component whitelist:

- Keep General, Appearance, Routing, Resilience, Advanced, Security.
- Remove cards/toggles for removed modules when they are still reachable inside retained tabs.
- Be careful with access tokens/API tokens: these belong to API management and should be preserved
  or moved, not deleted.

### CLI/OpenAPI Preparation

Phase 1 pruned hand-written CLI registration and added generated-command stopgaps for retained
video/music/image-edit endpoints. Phase 3 must still:

- update `docs/openapi.yaml`;
- regenerate `src/app/docs/lib/openapi.generated.ts`;
- regenerate `bin/cli/api-commands/*`;
- run the OpenAPI coverage/security/breaking checks listed in `目标.md`.

## Known Dirty/Generated Noise

After build attempts, `.source/dynamic.ts` and `.source/source.config.mjs` may appear as modified
without a content diff. Do not include them in the Phase 1/2 commits unless a real diff appears and
is intentionally reviewed.

## Suggested Validation For Phase 2

Run at minimum:

```bash
npm run typecheck:core
npm run lint
npm run build
```

Add focused route/API tests once runtime routes are disabled, especially to prove retained model
endpoints still import and respond while removed routes do not return successful business payloads.
