# OmniRoute Slim Handoff: Phase 1

Date: 2026-07-01
Current branch: `codex/slim-phase-0-inventory`

## Current State

Phase 0 is complete as an inventory/spec-hardening phase.

Changed files:

- `目标.md`
- `docs/omniroute-slim/phase-0-inventory.md`
- `docs/omniroute-slim/phase-0-progress.md`
- `docs/omniroute-slim/handoff-phase-1.md`

No runtime code has been changed yet.

## What Was Added To The Spec

`目标.md` now explicitly states:

- upstream keyword skip applies to routed model-call endpoints, not `/v1/models` list queries;
- keyword skip audit fields: `matchedRule`, `reasonCode`, `skippedTarget`, `finalFallback`, `timestamp`;
- stable route explanation `reasonCode` values include `keyword-hit`, `probing`, `concurrency-limit`, `budget-limit`, `quota-limit`, `no-fallback`;
- health states are ACTIVE, COOLDOWN, PROBING, DISABLED;
- concurrency is shared by `provider+account/key`, while health state is isolated by `model+provider+account/key`.

## Phase 1 Goal

Converge visible product entry points without deep physical deletion:

- Dashboard main navigation should expose only API Manager, Providers, Combos, Proxy, Usage, Activity, Logs, Settings.
- Settings navigation should expose only General, Appearance, Routing, Resilience, Advanced, Security.
- Deleted capabilities should no longer appear in sidebar, header descriptions, command palette, API explorer/docs navigation, or CLI help.
- Core model API/provider/combo/proxy/usage/logs/security/resilience surfaces must continue compiling.

## Recommended First Files

Start with these files because they centralize visible navigation:

- `src/shared/constants/sidebarVisibility.ts`
- `src/shared/components/Header.tsx`
- `src/shared/components/CommandPalette.tsx`
- `src/shared/constants/sidebarGroupVisibility.ts`
- `src/shared/validation/settingsSchemas.ts`

Then move to direct Dashboard route handling:

- `src/app/(dashboard)/dashboard/mcp`
- `src/app/(dashboard)/dashboard/a2a`
- `src/app/(dashboard)/dashboard/agent-skills`
- `src/app/(dashboard)/dashboard/omni-skills`
- `src/app/(dashboard)/dashboard/cli-agents`
- `src/app/(dashboard)/dashboard/cli-code`
- `src/app/(dashboard)/dashboard/acp-agents`
- `src/app/(dashboard)/dashboard/plugins`
- `src/app/(dashboard)/dashboard/cloud-agents`
- `src/app/(dashboard)/dashboard/providers/services`
- `src/app/(dashboard)/dashboard/context`
- `src/app/(dashboard)/dashboard/compression`
- `src/app/(dashboard)/dashboard/webhooks`
- `src/app/(dashboard)/dashboard/batch`
- `src/app/(dashboard)/dashboard/search-tools`
- `src/app/(dashboard)/dashboard/playground`
- `src/app/(dashboard)/dashboard/translator`

Use `docs/omniroute-slim/phase-0-inventory.md` as the route/API/CLI matrix.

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
- provider management and OAuth/API key storage
- combo CRUD/test/reorder and fallback
- ordinary outbound proxy configuration and resolution
- usage, call logs, request logs, security audit
- resilience settings and model/provider/account/key health behavior

## Watch Outs

- Do not delete historical DB migrations in Phase 1.
- Do not physically delete compression services until chat path has a disabled/no-op decision.
- Do not delete search provider catalog until `web_search` behavior in chat is decided.
- Do not delete provider OAuth paths just because a provider was also used by cloud-agent or CLI import features.
- Keep OpenAPI and generated CLI cleanup for Phase 3 unless Phase 1 removes routes that immediately break generated command registration.

## Validation Target For Phase 1

Run after implementation:

```bash
npm run lint
npm run typecheck:core
npm run test:unit:ci
npm run build
```

If a command fails, record the exact failing command, files, and whether the failure belongs to a removed module or a core surface regression.

## Next Deliverables

At the end of Phase 1:

- update `docs/omniroute-slim/phase-1-progress.md`;
- update this handoff or create `handoff-phase-2.md`;
- commit the phase work on a `codex/` branch.
