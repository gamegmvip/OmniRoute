# OmniRoute Slim Phase 1 Progress

Date: 2026-07-02
Branch: `codex/slim-phase-0-inventory`

## Scope

Phase 1 converged visible product entry points without deep physical deletion. The intent was to
make the slim product shape true at the Dashboard and CLI surfaces while preserving the core gateway
runtime for later, narrower cleanup phases.

## Completed Changes

### Dashboard Navigation

- `src/shared/constants/sidebarVisibility.ts`
  - Default sidebar presets now expose only the retained product entries:
    `api-manager`, `providers`, `combos`, `proxy`, `analytics`, `activity`, `logs`, and the six
    retained settings pages.
  - Historical hideable IDs and unused item definitions remain for Phase 2/schema cleanup, but they
    are no longer part of `SIDEBAR_SECTIONS`.
- `src/shared/components/Header.tsx`
  - Header descriptions were reduced to the retained sidebar item IDs.
  - Removed direct header descriptions for MCP, A2A, agents, skills, plugins, cloud agents,
    compression/context, search, webhooks, batches, playground, translator, and extension tools.

### Dashboard Direct Routes Disabled

These pages now call `notFound()` and no longer render an actionable UI:

- Agent/protocol/plugin surfaces:
  - `src/app/(dashboard)/dashboard/mcp/page.tsx`
  - `src/app/(dashboard)/dashboard/a2a/page.tsx`
  - `src/app/(dashboard)/dashboard/acp-agents/page.tsx`
  - `src/app/(dashboard)/dashboard/agent-skills/page.tsx`
  - `src/app/(dashboard)/dashboard/omni-skills/page.tsx`
  - `src/app/(dashboard)/dashboard/plugins/page.tsx`
  - `src/app/(dashboard)/dashboard/plugins/[name]/config/page.tsx`
  - `src/app/(dashboard)/dashboard/cloud-agents/page.tsx`
  - `src/app/(dashboard)/dashboard/tools/agent-bridge/page.tsx`
- External CLI/agent setup panels:
  - `src/app/(dashboard)/dashboard/cli-code/page.tsx`
  - `src/app/(dashboard)/dashboard/cli-code/[id]/page.tsx`
  - `src/app/(dashboard)/dashboard/cli-agents/page.tsx`
  - `src/app/(dashboard)/dashboard/cli-agents/[id]/page.tsx`
- Compression/context surfaces:
  - `src/app/(dashboard)/dashboard/context/page.tsx`
  - `src/app/(dashboard)/dashboard/context/settings/page.tsx`
  - `src/app/(dashboard)/dashboard/context/combos/page.tsx`
  - all context engine pages under `src/app/(dashboard)/dashboard/context/*/page.tsx`
  - `src/app/(dashboard)/dashboard/compression/page.tsx`
  - `src/app/(dashboard)/dashboard/compression/live/page.tsx`
  - `src/app/(dashboard)/dashboard/compression/studio/page.tsx`
- Removed operational/product modules:
  - `src/app/(dashboard)/dashboard/webhooks/page.tsx`
  - `src/app/(dashboard)/dashboard/batch/page.tsx`
  - `src/app/(dashboard)/dashboard/batch/files/page.tsx`
  - `src/app/(dashboard)/dashboard/search-tools/page.tsx`
  - `src/app/(dashboard)/dashboard/playground/page.tsx`
  - `src/app/(dashboard)/dashboard/translator/page.tsx`
  - `src/app/(dashboard)/dashboard/memory/page.tsx`
  - `src/app/(dashboard)/dashboard/endpoint/page.tsx`
  - `src/app/(dashboard)/dashboard/cache/media/page.tsx`
  - `src/app/(dashboard)/dashboard/media-providers/page.tsx`
  - `src/app/(dashboard)/dashboard/media-providers/[kind]/page.tsx`
  - `src/app/(dashboard)/dashboard/media-providers/[kind]/[id]/page.tsx`
  - `src/app/(dashboard)/dashboard/gamification/admin/page.tsx`
  - `src/app/(dashboard)/dashboard/leaderboard/page.tsx`
  - `src/app/(dashboard)/dashboard/profile/page.tsx`
  - `src/app/(dashboard)/dashboard/tokens/page.tsx`
- Non-core proxy extensions:
  - `src/app/(dashboard)/dashboard/tools/traffic-inspector/page.tsx`
  - `src/app/(dashboard)/dashboard/system/1proxy/page.tsx`
  - `src/app/(dashboard)/dashboard/system/mitm-proxy/page.tsx`
  - `src/app/(dashboard)/dashboard/relay/page.tsx`
  - `src/app/(dashboard)/dashboard/providers/services/page.tsx`

The embedded service iframe route
`src/app/(dashboard)/dashboard/providers/services/[name]/embed/[...path]/route.ts` now returns a
404 JSON response instead of reverse-proxying 9Router/CLIProxyAPI service UIs.

### Analytics Surface

- `src/app/(dashboard)/dashboard/analytics/page.tsx`
  - Removed the `evals` and `search` tabs from the main analytics UI.
  - Kept overview, provider utilization, combo health, and route trace, which remain tied to usage
    and route explanation.
- Direct analytics extension pages now call `notFound()`:
  - `src/app/(dashboard)/dashboard/analytics/evals/page.tsx`
  - `src/app/(dashboard)/dashboard/analytics/search/page.tsx`
  - `src/app/(dashboard)/dashboard/analytics/compression/page.tsx`
- Direct MCP/A2A audit pages now call `notFound()`:
  - `src/app/(dashboard)/dashboard/audit/mcp/page.tsx`
  - `src/app/(dashboard)/dashboard/audit/a2a/page.tsx`

### CLI Surface

- `bin/cli/commands/registry.mjs`
  - Stopped registering external CLI/agent integration commands:
    `launch`, `launch-codex`, `setup-codex`, `setup-claude`, `setup-opencode`, `setup-cline`,
    `setup-kilo`, `setup-continue`, `setup-cursor`, `setup-roo`, `setup-crush`, `setup-goose`,
    `setup-qwen`, `setup-aider`, and `configure`.
- `bin/cli/commands/setup.mjs`
  - Kept local gateway setup, admin password setup, provider connection setup, and provider test.
  - Removed `--list` supported-CLI-tool output and the nested `setup opencode` registration.
- `bin/cli/api-commands/registry.mjs`
  - Removed generated API tag registration for deleted/hidden capabilities such as playground,
    memory, messages, compression, translator, CLI tools, embedded services, cloud, agent bridge,
    traffic inspector, and agent skills.
  - Kept core generated tags for chat, responses, embeddings, images, audio, videos, music,
    moderations, rerank, models, providers, provider nodes, API keys, combos, settings, usage,
    pricing, OAuth, fallback, telemetry, and quota.
- `bin/cli/api-commands/images.mjs`
  - Added the retained `POST /api/v1/images/edits` command.
- `bin/cli/api-commands/videos.mjs` and `bin/cli/api-commands/music.mjs`
  - Added retained video/music generated-command shims for `GET` and `POST` generation endpoints.
  - This is a Phase 1 stopgap; Phase 3 still needs OpenAPI regeneration to make these files
    source-of-truth generated artifacts.

## Retained Core Surfaces

Phase 1 intentionally did not edit these core API route files:

- `src/app/api/v1/chat/completions/route.ts`
- `src/app/api/v1/responses/route.ts`
- `src/app/api/v1/models/route.ts`
- `src/app/api/v1/embeddings/route.ts`
- `src/app/api/v1/images/generations/route.ts`
- `src/app/api/v1/images/edits/route.ts`
- `src/app/api/v1/audio/speech/route.ts`
- `src/app/api/v1/audio/transcriptions/route.ts`
- `src/app/api/v1/videos/generations/route.ts`
- `src/app/api/v1/music/generations/route.ts`
- `src/app/api/v1/moderations/route.ts`
- `src/app/api/v1/rerank/route.ts`

Provider management, combo management, ordinary outbound proxy configuration, usage/logs, security
settings, routing settings, and resilience settings were left in place for Phase 2 validation.

## Verification

- `npm run typecheck:core`
  - Result: passed.
  - Final run completed after Dashboard route, embedded-service route, and CLI changes.
- `npm run lint`
  - Result: passed with exit code 0.
  - Output still reports 4088 warnings, all warnings and no errors. The warnings are existing
    repository-wide `@typescript-eslint/no-explicit-any` warnings across `open-sse/`, `src/`, and
    tests.
- `node --check bin/cli/api-commands/videos.mjs`
  - Result: passed.
- `node --check bin/cli/api-commands/music.mjs`
  - Result: passed.
- `node --check bin/cli/api-commands/images.mjs`
  - Result: passed.
- `node --check bin/cli/commands/setup.mjs`
  - Result: passed.
- `npx prettier --write -- <changed files>`
  - Result: passed.
- `npm run build`
  - Result: failed.
  - First run failed with `EPERM: operation not permitted, scandir 'C:\Users\Administrator\AppData\Local\Application Data'`.
  - Reran outside the sandbox using the approved `npm run build` prefix; it failed the same way on
    `C:\Users\Administrator\Application Data` and `C:\Users\Administrator\AppData\Local\Application Data`.
  - Current evidence points to a Windows junction / Next tracing glob issue, not a TypeScript or page
    compile error from this phase. This must be resolved before final acceptance.

## Risks And Remaining Work

- OpenAPI is not yet synchronized with the final slim route set. Generated CLI changes in this phase
  are a stopgap; Phase 3 must regenerate from `docs/openapi.yaml`.
- Deleted Dashboard surfaces are hidden/404, but many underlying API routes, DB modules, service
  modules, tests, i18n keys, and docs still exist. Phase 2 must remove or disable runtime entry
  points safely.
- Settings schemas and old sidebar item definitions still contain removed-module fields/IDs. They
  were left for Phase 2 to avoid broad schema churn during visible-entry convergence.
- Build currently fails because Next/webpack scans protected Windows user-directory junctions.
  This blocks final acceptance until fixed or isolated.
- Subagent execution was attempted for parallel entry/CLI scans, but the agent tool returned
  `not_found` for both spawned agent IDs. Phase work continued locally.

## Phase 1 Decision Notes

- Direct pages were disabled with `notFound()` instead of deleting component directories. This keeps
  dependency churn low and makes Phase 2 physical deletion easier to review.
- Historical DB migrations were not touched.
- Compression/search runtime services were not physically removed in this phase.
- `contexts` in the CLI was retained because it manages CLI remote contexts/profiles, not the
  Dashboard compression/context feature removed from the slim product.
