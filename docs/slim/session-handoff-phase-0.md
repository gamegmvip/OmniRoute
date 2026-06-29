# Session Handoff: Slim Phase 0

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

## Completed In This Session

- Created and refined `目标.md` as the slim-down target specification.
- Added explicit acceptance criteria for preserved model endpoints, model chains, upstream keyword skip, route explanation, health-state granularity, CLI/OpenAPI generation, and staged delivery.
- Completed Phase 0 inventory for dashboard, API routes, CLI commands, OpenAPI, runtime coupling, proxy boundaries, and test impact.
- Added this handoff document and `docs/slim/phase-0-inventory.md`.

No runtime source code was intentionally changed in Phase 0.

## Current Worktree Scope

Expected Phase 0 files:

- `目标.md`
- `docs/slim/phase-0-inventory.md`
- `docs/slim/session-handoff-phase-0.md`

Before continuing, run:

```powershell
git status --short --branch
git log -1 --oneline
```

## Current Evidence Snapshot

- `src/app/api/**/route.ts`: 531 files.
- `docs/openapi.yaml`: 201 path entries.
- `bin/cli/commands/*.mjs`: 81 hand-written command files.
- `bin/cli/api-commands/*.mjs`: 32 generated command files.

Important Phase 0 references:

- Target spec: `目标.md`
- Dashboard navigation: `src/shared/constants/sidebarVisibility.ts`
- Chat core coupling: `open-sse/handlers/chatCore.ts`
- Top-level chat handler: `src/sse/handlers/chat.ts`
- Combo routing: `open-sse/services/combo.ts`
- Hand-written CLI registry: `bin/cli/commands/registry.mjs`
- Generated CLI registry: `bin/cli/api-commands/registry.mjs`
- Independent MCP CLI startup: `bin/omniroute.mjs`
- OpenAPI: `docs/openapi.yaml`

## Next Session Goal: Phase 1 Product Entry Convergence

Phase 1 should remove or disable user-visible entry points while preserving core gateway behavior. Do not physically delete deep runtime modules until their consumers are proven gone.

Primary targets:

- Dashboard main navigation and removed dashboard pages.
- Settings tabs/cards that do not serve the core gateway.
- Hand-written CLI commands for removed features.
- Generated CLI exposure after OpenAPI cleanup where practical.
- Removed API routes that can be made unreachable without breaking core consumers.
- Documentation/navigation entries that advertise removed features.

Preserve:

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
- Provider management, OAuth/API key storage, model sync, combo CRUD/test/reorder, ordinary outbound proxy, usage/logs, route explain, security, and resilience settings.

## Phase 1 Suggested File Targets

Start here:

- `src/shared/constants/sidebarVisibility.ts`
- `src/app/(dashboard)/dashboard/settings/page.tsx`
- `src/app/(dashboard)/dashboard/settings/advanced/page.tsx`
- `bin/cli/commands/registry.mjs`
- `bin/omniroute.mjs`

Then inspect pages/routes referenced by removed sidebar entries before deleting files.

Use Phase 0 inventory before touching:

- `open-sse/handlers/chatCore.ts`
- `src/sse/handlers/chat.ts`
- `open-sse/services/combo.ts`
- `src/lib/db/proxies.ts`
- `src/lib/oauth/*`
- `src/instrumentation-node.ts`
- `src/lib/webhookDispatcher.ts`
- `open-sse/services/batchProcessor.ts`
- `open-sse/utils/proxyFallback.ts`

These are shared runtime paths and should be changed only after focused tests or clear no-op boundaries exist.

## Phase 1 Validation Commands

Required by `目标.md`:

```bash
npm run lint
npm run typecheck:core
npm run test:unit:ci
npm run build
```

If any command fails, record the failing command, failure summary, affected files, and whether it is caused by removed functionality or a core regression. Do not waive failures with a broad "to be deleted later" note.

## Known Risks For Phase 1

- `src/shared/constants/sidebarVisibility.ts` contains many removed IDs, but pages and route handlers may still import shared modules.
- `bin/omniroute.mjs` supports `--mcp` independently from `bin/cli/commands/registry.mjs`.
- `docs/openapi.yaml` does not list every route; route deletion must use filesystem inventory, not OpenAPI alone.
- `open-sse/handlers/chatCore.ts` still calls memory/skills injection, skills interception, plugin hooks, and compression logic.
- `open-sse/services/combo.ts` is core and also contains compression fallback logic.
- Preserved `videos`, `music`, and `images/edits` routes need OpenAPI/generated CLI coverage in Phase 3.
- `src/instrumentation-node.ts` can keep removed background processors alive even after API routes are hidden.
- Route explain depends on `call_logs`; do not delete or bypass call-log writes while preserving route explanation.
- Health state is assembled from call logs, model lockouts, rate limits, connection status, and key health; the new upstream-keyword skip feature needs explicit tests to avoid poisoning whole providers.
- Ordinary outbound proxy is used outside chat, including OAuth, model sync, quota usage, and provider tests.

## Phase 1 Exit Criteria

- Dashboard only exposes retained product areas.
- Removed feature entries are gone from visible navigation, settings, and CLI help.
- Removed API routes are either unreachable or documented as deferred because they still have a core consumer.
- Core model endpoints, provider management, combo, proxy, usage/logs, security, and resilience still compile.
- Progress and handoff docs are updated for Phase 1.
- A Phase 1 git commit is created.
