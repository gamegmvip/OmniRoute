# OmniRoute Slim Phase 0 Progress

Date: 2026-07-01
Branch: `codex/slim-phase-0-inventory`

## Completed

- Re-read and corrected `目标.md` as the authoritative slim-scope spec.
- Added missing acceptance detail from the reference project:
  - keyword skip applies to routed model-call endpoints, not `/v1/models` list queries;
  - keyword skip audit summary fields are explicit and sanitized;
  - route explanation has a stable minimum `reasonCode` set;
  - health state machine includes ACTIVE, COOLDOWN, PROBING, DISABLED;
  - concurrency is intentionally shared by `provider+account/key`, while health is isolated by `model+provider+account/key`.
- Performed Phase 0 local inventory and created `docs/omniroute-slim/phase-0-inventory.md`.
- Identified primary Phase 1 cut points:
  - `src/shared/constants/sidebarVisibility.ts`
  - `src/shared/components/Header.tsx`
  - `src/shared/components/CommandPalette.tsx`
  - `src/shared/validation/settingsSchemas.ts`
  - `src/shared/constants/sidebarGroupVisibility.ts`
  - selected Dashboard/API/CLI/OpenAPI entry points listed in the inventory.

## Evidence

Commands run:

```bash
git status --short
Get-ChildItem "src/app/(dashboard)/dashboard" -Directory
Get-ChildItem "src/app/api/v1" -Recurse -Filter route.ts
Get-ChildItem "src/app/api" -Directory
Get-ChildItem "bin/cli/commands" -File
Get-ChildItem "bin/cli/api-commands" -File
Get-Content "src/shared/constants/sidebarVisibility.ts" -Encoding UTF8 -TotalCount 260
Get-Content "src/shared/constants/sidebarGroupVisibility.ts" -Encoding UTF8 -TotalCount 220
Select-String -Path "src/shared/constants/sidebarVisibility.ts" -Pattern "id:|href:|i18nKey:" -Context 0,1
Select-String -Path "目标.md" -Pattern "健康状态机|并发控制与健康状态|该能力作用于所有保留|稳定 reasonCode|keyword-hit|`reasonCode`|`timestamp`|\\x08|\\x0c" -Context 1,2
python3 -c "from pathlib import Path; s=Path('目标.md').read_text(encoding='utf-8'); ..."
```

Observed counts:

- Dashboard top-level directories: 49
- `/api/v1` route files: 78
- Hand-written CLI command files: 81
- Generated CLI API command files: 32

## Verification Status

- Full build/test gates were not run in Phase 0 because this phase only changes documentation and inventory.
- Text sanity check for `目标.md` confirmed no backspace/form-feed/tab control characters remain after fixing the PowerShell backtick issue.
- Next implementation phase must run at least:

```bash
npm run lint
npm run typecheck:core
npm run test:unit:ci
npm run build
```

## Risks

- Sub-agent exploration was attempted but failed before work with upstream 403. Phase 0 evidence is from local tooling only.
- Dashboard navigation is centralized enough for a clean first pass, but direct route access will still work until Phase 1 removes or hard-disables page/API route files.
- `settingsSchemas.ts` contains MCP/A2A and sidebar settings; deleting too aggressively can break persisted settings validation.
- Compression and search have runtime coupling to chat; they require no-op decisions before physical deletion.
- Generated CLI and OpenAPI must be updated together in Phase 3, not by hand.

## Next Phase

Phase 1 should implement product-entry convergence:

1. Reduce sidebar/navigation/command palette to the target product shape.
2. Remove or hard-disable the first set of deleted Dashboard pages.
3. Remove or hard-disable matching API routes for MCP/A2A/agents/skills/plugins/cloud/embedded/tunnels/MITM/webhooks/evals/files/batches/search.
4. Preserve core model API, provider, combo, proxy, usage/logs, security, and resilience paths.
5. Add or update route/navigation smoke tests for the changed entry set.
