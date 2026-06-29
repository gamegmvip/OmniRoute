# OmniRoute Slim Phase 1 Progress

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

Scope: product entry convergence. This phase removes or disables user-visible entry points while preserving the core gateway runtime.

## Completed

### Dashboard And Settings

- Narrowed the visible dashboard sidebar to the retained gateway surfaces in `src/shared/constants/sidebarVisibility.ts`: API manager, providers, combos, proxy, analytics, activity, logs, and retained settings pages.
- Redirected removed legacy settings tabs and direct settings pages to retained destinations:
  - `ai`, `featureFlags`, and `feature-flags` to general settings.
  - `sidebar` to appearance settings.
  - `access-tokens` to API manager.
- Removed `CliproxyapiSettingsTab` from advanced settings.
- Removed tunnel visibility controls from appearance settings.

### CLI

- Removed removed-feature command registration from `bin/cli/commands/registry.mjs`.
- Trimmed `bin/cli/commands/open.mjs` resource aliases for removed dashboard pages.
- Disabled the independent `bin/omniroute.mjs --mcp` startup path. It now exits non-zero with a slim-build removal message instead of importing `bin/mcp-server.mjs`.

### API

- Changed only the selected low-risk headroom lifecycle endpoints to removed no-ops:
  - `/api/headroom/start`
  - `/api/headroom/stop`
- Both return HTTP 410 with a slim-build removal message.
- No other API route was expanded into scope.

### Tests

- Updated slim acceptance tests for:
  - Visible sidebar whitelist.
  - Hidden tools/compression engine navigation.
  - Settings redirects.
  - Removed CLI registry commands.
  - Disabled `omniroute --mcp`.
  - Headroom start/stop 410 responses.

### Target Document Sync

The current commit also includes a main-thread update to `目标.md` adding:

- Phase acceptance evidence package requirements.
- One-vote veto items for slim-down acceptance.

This was not produced by the Phase 1 sub-session, but it belongs to the current slim target documentation and is intentionally included.

## Removed Entry Matrix

| Area      | Entry                                 | Phase 1 status                             | Evidence                                                                                                                        |
| --------- | ------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard | Removed sidebar groups and items      | Hidden from `SIDEBAR_SECTIONS`             | `tests/unit/sidebar-visibility.test.ts`, `tests/unit/sidebar-tools-group.test.ts`, `tests/unit/ui/sidebar-engine-items.test.ts` |
| Settings  | Removed legacy tabs and direct pages  | Redirected to retained pages               | `tests/unit/sidebar-visibility.test.ts`                                                                                         |
| Settings  | Cliproxy API advanced card            | Removed from advanced settings render path | Source diff in `src/app/(dashboard)/dashboard/settings/advanced/page.tsx`                                                       |
| Settings  | Tunnel visibility controls            | Removed from appearance settings UI        | Source diff in `src/app/(dashboard)/dashboard/settings/components/AppearanceTab.tsx`                                            |
| CLI       | Removed hand-written command families | Not registered                             | `tests/unit/cli-program.test.ts`                                                                                                |
| CLI       | `omniroute --mcp`                     | Disabled with non-zero exit                | `tests/unit/bin-omniroute-mcp.test.ts`                                                                                          |
| API       | `/api/headroom/start`                 | HTTP 410 no-op                             | `tests/unit/headroom-proxy-lifecycle.test.ts`                                                                                   |
| API       | `/api/headroom/stop`                  | HTTP 410 no-op                             | `tests/unit/headroom-proxy-lifecycle.test.ts`                                                                                   |

## Core Protection Matrix

| Core capability                                               | Phase 1 protection                        |
| ------------------------------------------------------------- | ----------------------------------------- |
| `/v1/*` model invocation routes                               | Not touched in this phase.                |
| Provider management and OAuth/API key storage                 | Not touched in this phase.                |
| Model sync and provider/model mapping                         | Not touched in this phase.                |
| Combo routing and fallback runtime                            | Not touched in this phase.                |
| Ordinary outbound proxy support                               | Navigation retained; runtime not removed. |
| Usage, activity, logs, security, routing, resilience settings | Navigation retained.                      |
| Deep runtime hooks in chat/combo/compression/skills/plugins   | Not physically removed in Phase 1.        |

## Validation

Commands run:

```powershell
npm ci
npx prettier --write bin/cli/commands/open.mjs bin/cli/commands/registry.mjs bin/omniroute.mjs src/app/(dashboard)/dashboard/settings/access-tokens/page.tsx src/app/(dashboard)/dashboard/settings/advanced/page.tsx src/app/(dashboard)/dashboard/settings/ai/page.tsx src/app/(dashboard)/dashboard/settings/components/AppearanceTab.tsx src/app/(dashboard)/dashboard/settings/feature-flags/page.tsx src/app/(dashboard)/dashboard/settings/page.tsx src/app/(dashboard)/dashboard/settings/sidebar/page.tsx src/app/api/headroom/start/route.ts src/app/api/headroom/stop/route.ts src/shared/constants/sidebarVisibility.ts tests/unit/bin-omniroute-mcp.test.ts tests/unit/cli-program.test.ts tests/unit/headroom-proxy-lifecycle.test.ts tests/unit/sidebar-tools-group.test.ts tests/unit/sidebar-visibility.test.ts tests/unit/ui/sidebar-engine-items.test.ts
node --import tsx/esm --test tests/unit/sidebar-visibility.test.ts tests/unit/sidebar-tools-group.test.ts tests/unit/ui/sidebar-engine-items.test.ts tests/unit/headroom-proxy-lifecycle.test.ts tests/unit/cli-program.test.ts tests/unit/bin-omniroute-mcp.test.ts
git diff --check
npm run typecheck:core
npm run lint
npm run test:unit:ci
node --import tsx --import ./open-sse/utils/setupPolyfill.ts --import ./tests/_setup/isolateDataDir.ts --test tests/unit/api/compression/rtk-learn-discover-routes.test.ts
node --import tsx --import ./open-sse/utils/setupPolyfill.ts --import ./tests/_setup/isolateDataDir.ts --test tests/unit/authz/client-api-policy-fallback.test.ts
node --import tsx --import ./open-sse/utils/setupPolyfill.ts --import ./tests/_setup/isolateDataDir.ts --test tests/unit/authz/management-policy.test.ts
node --import tsx --import ./open-sse/utils/setupPolyfill.ts --import ./tests/_setup/isolateDataDir.ts --test tests/unit/authz/pipeline.test.ts
```

Results:

- `npm ci`: passed. It installed dependencies and created a local `.env` from `.env.example`; `.env` is not staged.
- `npx prettier --write ...`: passed.
- Focused Phase 1 tests: passed, 45 tests, 0 failures.
- `git diff --check`: passed after docs were added, with CRLF warnings only.
- `npm run typecheck:core`: passed.
- `npm run lint`: passed with exit code 0. ESLint reported 0 errors and 4104 existing warnings.
- `npm run test:unit:ci`: attempted. The run was stopped after it had already reported failures and continued into long batch-processing tests. Focused reruns show the observed failures are Windows `EPERM` cleanup failures when tests call `fs.rmSync` on temporary `DATA_DIR` folders.
- `tests/unit/api/compression/rtk-learn-discover-routes.test.ts`: failed in `beforeEach`/`after` with `EPERM` deleting the temporary directory.
- `tests/unit/authz/client-api-policy-fallback.test.ts`: assertions passed; file failed in `after` with `EPERM` deleting the temporary directory.
- `tests/unit/authz/management-policy.test.ts`: assertions passed; file failed in `after` with `EPERM` deleting the temporary directory.
- `tests/unit/authz/pipeline.test.ts`: assertions passed; file failed in `after` with `EPERM` deleting the temporary directory.
- `npm run build`: not run. The full unit attempt already exceeded the time budget and exposed the Windows temp cleanup failure above, so build was deferred rather than extending Phase 1 further.

## Risks And Deferred Work

- OpenAPI and generated CLI still expose removed API families. Phase 3 must update `docs/openapi.yaml`, generated docs, API Explorer, and `bin/cli/api-commands/*`.
- Runtime paths for compression, skills, plugins, MCP/A2A modules, webhooks, batch/files, and combo internals remain present unless explicitly disabled in later phases with coverage.
- Only `/api/headroom/start` and `/api/headroom/stop` were changed in Phase 1. Other API routes were intentionally left untouched.
- `HIDEABLE_SIDEBAR_ITEM_IDS` still contains old IDs for settings compatibility; visible navigation is controlled by the reduced `SIDEBAR_SECTIONS`.
- UI screenshot evidence was not captured in Phase 1 because no dev server/build was started. Automated sidebar/settings tests are the current evidence; the next evidence package should add screenshots.
- Windows temp directory cleanup can fail with `EPERM` while SQLite-backed tests still hold handles. This affects full unit reliability on this workstation and should be handled separately from slim feature removal.
