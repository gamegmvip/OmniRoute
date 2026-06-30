# Session Handoff: Slim Phase 2

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

## Completed In Phase 2

- Added `src/lib/api/slimRemoved.ts`, a shared management-auth-aware 410 handler for removed slim-build API surfaces.
- Converted `/api/agent-skills/*` route handlers to slim-build 410 responses.
- Converted `/api/skills/*` route handlers to slim-build 410 responses.
- Converted `/api/plugins/*` route handlers to slim-build 410 responses.
- Converted `/api/mcp/*` route handlers to slim-build 410 responses.
- Stopped those route files from importing removed Agent Skills, Skills, Plugins, and MCP business runtimes.
- Replaced old success-path route tests with negative slim-route contract tests.
- Added cross-family route coverage in `tests/unit/slim-removed-routes.test.ts`.
- Kept core `/v1/*`, provider, OAuth/API key, model sync, combo, proxy, usage/logs, security, and resilience paths untouched.

## Expected Worktree Files

Source files changed or added:

- `src/lib/api/slimRemoved.ts`
- `src/app/api/agent-skills/route.ts`
- `src/app/api/agent-skills/[id]/route.ts`
- `src/app/api/agent-skills/[id]/raw/route.ts`
- `src/app/api/agent-skills/coverage/route.ts`
- `src/app/api/agent-skills/generate/route.ts`
- `src/app/api/skills/route.ts`
- `src/app/api/skills/[id]/route.ts`
- `src/app/api/skills/executions/route.ts`
- `src/app/api/skills/install/route.ts`
- `src/app/api/skills/marketplace/route.ts`
- `src/app/api/skills/marketplace/install/route.ts`
- `src/app/api/skills/skillssh/route.ts`
- `src/app/api/skills/skillssh/install/route.ts`
- `src/app/api/plugins/route.ts`
- `src/app/api/plugins/scan/route.ts`
- `src/app/api/plugins/marketplace/route.ts`
- `src/app/api/plugins/[name]/route.ts`
- `src/app/api/plugins/[name]/activate/route.ts`
- `src/app/api/plugins/[name]/deactivate/route.ts`
- `src/app/api/plugins/[name]/config/route.ts`
- `src/app/api/mcp/status/route.ts`
- `src/app/api/mcp/tools/route.ts`
- `src/app/api/mcp/audit/route.ts`
- `src/app/api/mcp/audit/stats/route.ts`
- `src/app/api/mcp/sse/route.ts`
- `src/app/api/mcp/stream/route.ts`

Tests changed or added:

- `tests/unit/slim-removed-routes.test.ts`
- `tests/unit/agentSkills-routes.test.ts`
- `tests/unit/skills-routes.test.ts`
- `tests/unit/skills-skillssh.test.ts`
- `tests/unit/plugins-route-error-sanitization.test.ts`
- `tests/unit/management-auth-hardening.test.ts`
- `tests/unit/plugins-api-routes.test.ts`
- `tests/unit/plugins-marketplace.test.ts`

Phase documentation:

- `docs/slim/phase-2-progress.md`
- `docs/slim/session-handoff-phase-2.md`

## Validation Snapshot

Passing:

- Focused Phase 2 route tests: 71 passed, 0 failed.
- `npm run typecheck:core`.
- `npm run lint`: exit 0, 0 errors, 4088 existing warnings.
- Static search confirmed no route-level imports of `@/lib/agentSkills`, `@/lib/skills`, `@/lib/plugins`, MCP server modules, `pluginManager`, `skillRegistry`, `createMcp`, or `handleMcp` remain under the disabled route families.

Known verification notes:

- First focused test run inside the sandbox failed with `spawn EPERM`; rerun with permitted `node --import` succeeded.
- Initial `git diff --check` found extra blank lines at EOF in small route shims; they were removed before final verification.
- Full unit, integration, Vitest, and build were not run in this phase. Phase 1 already exposed unrelated Windows SQLite temp cleanup `EPERM` failures in full unit runs.

## Remaining Phase 2 Risks

- Phase 2 proves API route entry disconnection, not full runtime deletion.
- MCP, Skills, Plugins, and Agent Skills libraries and DB modules can still exist until later consumer audits prove they are unused.
- Dashboard direct pages for removed capabilities may still exist behind hidden navigation.
- CLI modules can still contain removed MCP/skills/plugin commands until the CLI/OpenAPI cleanup phase.
- OpenAPI, generated API Explorer, generated CLI commands, docs, i18n, and counts are still stale until Phase 3.
- Chat core and shared services may still reference plugin or skills hooks. Treat those as a separate runtime-disconnection target with focused tests.

## Next Phase Goal

Phase 3 should focus on docs, OpenAPI, generated CLI, CLI help/completion, i18n, and count/check scripts.

Recommended first steps:

- Inventory `docs/openapi.yaml`, `src/app/docs/lib/openapi.generated.ts`, `bin/cli/api-commands/*`, CLI command registry/help/completion, and i18n keys for removed `/api/mcp`, `/api/agent-skills`, `/api/skills`, and `/api/plugins` surfaces.
- Regenerate OpenAPI-derived artifacts after removing stale endpoints.
- Ensure every retained `/v1/*` model invocation endpoint remains present in OpenAPI and generated CLI, especially `responses`, `models`, `embeddings`, `images`, `audio`, `videos`, `music`, `moderations`, and `rerank`.
- Remove public docs/navigation references to MCP, A2A, agents, Skills, plugins, cloud agents, embedded services, compression, webhooks, evals, files, batches, search, tunnels, and MITM where they are no longer product capabilities.
- Preserve core CLI/manual commands for chat, models, providers, keys, combo, usage/logs, health/status, settings, and proxy.

Suggested validation commands for Phase 3:

```powershell
npm run prebuild:docs
npm run build:cli-api
npm run check:docs-all
npm run check:openapi-coverage
npm run check:openapi-routes
npm run check:openapi-security-tiers
npm run check:openapi-breaking
npm run check:provider-consistency
npm run check
npm run build
```
