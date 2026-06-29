# Session Handoff: Slim Phase 1

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

## Completed In Phase 1

- Converged dashboard navigation to retained gateway entries.
- Redirected removed settings tabs/pages to retained destinations.
- Removed visible Cliproxy API and tunnel visibility settings controls.
- Converged the hand-written CLI registry by unregistering removed feature commands.
- Disabled `bin/omniroute.mjs --mcp` as an independent MCP stdio entry.
- Changed only `/api/headroom/start` and `/api/headroom/stop` to HTTP 410 no-ops.
- Updated focused slim acceptance tests for the Phase 1 entry removals.
- Included the main-thread `目标.md` update for evidence-package and veto acceptance rules.

## Expected Worktree Files

Phase 1 source and test files:

- `bin/cli/commands/open.mjs`
- `bin/cli/commands/registry.mjs`
- `bin/omniroute.mjs`
- `src/app/(dashboard)/dashboard/settings/access-tokens/page.tsx`
- `src/app/(dashboard)/dashboard/settings/advanced/page.tsx`
- `src/app/(dashboard)/dashboard/settings/ai/page.tsx`
- `src/app/(dashboard)/dashboard/settings/components/AppearanceTab.tsx`
- `src/app/(dashboard)/dashboard/settings/feature-flags/page.tsx`
- `src/app/(dashboard)/dashboard/settings/page.tsx`
- `src/app/(dashboard)/dashboard/settings/sidebar/page.tsx`
- `src/app/api/headroom/start/route.ts`
- `src/app/api/headroom/stop/route.ts`
- `src/shared/constants/sidebarVisibility.ts`
- `tests/unit/bin-omniroute-mcp.test.ts`
- `tests/unit/cli-program.test.ts`
- `tests/unit/headroom-proxy-lifecycle.test.ts`
- `tests/unit/sidebar-tools-group.test.ts`
- `tests/unit/sidebar-visibility.test.ts`
- `tests/unit/ui/sidebar-engine-items.test.ts`

Phase documentation:

- `目标.md`
- `docs/slim/phase-1-progress.md`
- `docs/slim/session-handoff-phase-1.md`

## Validation Snapshot

Passing:

- `npm ci`
- `npx prettier --write ...`
- Focused Phase 1 unit command: 45 passed, 0 failed.
- `git diff --check`: passed after docs were added, with CRLF warnings only.
- `npm run typecheck:core`
- `npm run lint`: exit 0, 0 errors, 4104 warnings.

Attempted with failure/stop:

- `npm run test:unit:ci`: stopped after long runtime and visible failures. Focused reruns show Windows `EPERM` cleanup failures deleting temporary `DATA_DIR` folders, not Phase 1 assertion failures.

Not run:

- `npm run build`: deferred because the full unit run already exceeded the practical Phase 1 validation window and exposed the Windows temp cleanup issue.

Commit-time state was checked with:

```powershell
git diff --check
git status --short
```

## Known Failure Details

Focused failing reruns:

- `tests/unit/api/compression/rtk-learn-discover-routes.test.ts`: `EPERM` from `fs.rmSync` on temporary `DATA_DIR` in setup/cleanup.
- `tests/unit/authz/client-api-policy-fallback.test.ts`: all assertions passed; file failed in cleanup with `EPERM`.
- `tests/unit/authz/management-policy.test.ts`: all assertions passed; file failed in cleanup with `EPERM`.
- `tests/unit/authz/pipeline.test.ts`: all assertions passed; file failed in cleanup with `EPERM`.

## Next Phase Goal

Phase 2 should focus on runtime disconnection only where coverage is clear. Start by proving consumers are gone before deleting shared modules.

Recommended next targets:

- Add screenshot evidence for retained dashboard pages and removed direct-entry redirects.
- Decide whether compression/headroom runtime should be fully disabled or retained as hidden internal plumbing.
- Audit generated CLI and OpenAPI exposure in preparation for Phase 3.
- Review MCP/A2A/plugin/skills runtime entry points separately from dashboard and CLI visibility.
- Keep provider management, OAuth/API key storage, model sync, combo routing, fallback, proxy, usage/logs, and resilience paths protected.

Do not physically delete these without targeted coverage:

- `open-sse/handlers/chatCore.ts`
- `open-sse/services/combo.ts`
- `src/instrumentation-node.ts`
- `src/lib/webhookDispatcher.ts`
- proxy, OAuth, and model sync core paths
