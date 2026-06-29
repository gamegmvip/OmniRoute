# OmniRoute Slim Phase 0 Inventory

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

Scope: read-only inventory for the slim-down work described in `目标.md`. No runtime code was deleted in this phase.

## Commands Run

```powershell
git status --short --branch
rg -n "^## 验收标准|验收|CLI|OpenAPI|关键词|providerModel|模型链|健康状态|路由解释" 目标.md
rg -n "agent-skills|omni-skills|cli-agents|cli-code|acp-agents|agent-bridge|plugins|mcp|a2a|compression|traffic-inspector|settings-sidebar|settings-feature-flags|settings-ai|api-endpoints|cloud-agents" src/shared/constants/sidebarVisibility.ts
rg -n "injectMemoryAndSkills|compression|plugin|handleToolCallExecution|web_search|modelAlias|alias|resolveModelAlias|handleComboChat|route" open-sse/handlers/chatCore.ts src/sse/handlers/chat.ts open-sse/services/combo.ts
rg -n -- "--mcp|\bmcp\b|\ba2a\b|skills|plugin|cloud|eval|webhooks|compression|files|batches|context-eng|oneproxy|tunnel|chat|models|providers|keys|combo|usage|logs|health|status|settings|proxy" bin/omniroute.mjs bin/cli/commands/registry.mjs bin/cli/api-commands/registry.mjs
rg -n "^  /api/(compression|context|services|evals|tools|agent-skills|cloud|v1/(files|batches|search))|^  /api/v1/(chat/completions|responses|embeddings|images|audio|moderations|rerank|models)" docs/openapi.yaml
Select-String -Path package.json -Pattern '"prebuild:docs"|"build:cli-api"|"check:docs-all"|"check:openapi-coverage"|"check:openapi-routes"|"check:openapi-security-tiers"|"check:openapi-breaking"|"check:provider-consistency"|"typecheck:core"|"test:unit:ci"|"build"|"check"'
```

Snapshot counts:

- `src/app/api/**/route.ts`: 531 files.
- `docs/openapi.yaml`: 201 path entries.
- `bin/cli/commands/*.mjs`: 81 hand-written command files.
- `bin/cli/api-commands/*.mjs`: 32 generated command files.

## Target Document Updates

`目标.md` now includes executable acceptance criteria for:

- Product entry convergence.
- Preserved model invocation API.
- Model chains, upstream model mapping, and `providerModel`-equivalent behavior.
- Upstream keyword skip for upstream error bodies, non-streaming bodies, and SSE chunks.
- Route explanation with `selected`, `eligible`, `skipped`, and stable `reasonCode`.
- Health state isolated by `model + provider + account/key`.
- CLI and OpenAPI generation gates.
- Stage-by-stage handoff and commit requirements.

## Core API Preservation

The following model invocation routes exist and are in scope for preservation:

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

OpenAPI currently covers these preserved endpoints:

- `/api/v1/chat/completions`
- `/api/v1/responses`
- `/api/v1/embeddings`
- `/api/v1/images/generations`
- `/api/v1/audio/speech`
- `/api/v1/audio/transcriptions`
- `/api/v1/moderations`
- `/api/v1/rerank`
- `/api/v1/models`

OpenAPI and generated CLI currently need follow-up for preserved routes:

- `/api/v1/images/edits`
- `/api/v1/videos/generations`
- `/api/v1/music/generations`

Phase 3 must update `docs/openapi.yaml`, regenerate `src/app/docs/lib/openapi.generated.ts`, and regenerate `bin/cli/api-commands/*` so API Explorer and CLI match the preserved routes.

## Dashboard Inventory

The main dashboard navigation source is `src/shared/constants/sidebarVisibility.ts`.

Entries to remove or collapse during Phase 1 include:

- Compression/context group: `compression-context`, `compression-studio`.
- Tool entries: `cli-code`, `cli-agents`, `acp-agents`, `cloud-agents`, `agent-bridge`, `traffic-inspector`.
- Integration/API endpoint panels: `api-endpoints`.
- Analytics entries tied to removed features: `analytics-compression`.
- Audit entries tied to removed transports: `audit-mcp`, `audit-a2a`.
- Agentic sections: `mcp`, `a2a`, `agent-skills`, `plugins`, `omni-skills`.
- Settings tabs not retained as standalone tabs: `settings-ai`, `settings-feature-flags`, `settings-sidebar`.

Phase 1 should preserve only the target top-level product entries from `目标.md`: API management, providers, combos, proxy, usage, activity, logs, and settings.

Settings follow-up:

- `src/app/(dashboard)/dashboard/settings/page.tsx` has legacy redirects for tabs that must not remain as standalone retained tabs.
- `src/app/(dashboard)/dashboard/settings/advanced/page.tsx` imports and renders `CliproxyapiSettingsTab`; Phase 1 should remove that embedded-service entry from Advanced.
- `src/app/(dashboard)/dashboard/settings/routing/page.tsx` contains core routing pieces that should be protected: combo defaults, model aliases, fallback chains, model routing, routing policy, and background degradation.

## API Route Inventory

Preserve these core groups:

- API/auth/key management: `src/app/api/keys/route.ts`, `src/app/api/cli/tokens/route.ts`.
- Provider core: `src/app/api/providers/route.ts`, `src/app/api/providers/[id]/route.ts`, `src/app/api/providers/[id]/test/route.ts`, `src/app/api/providers/[id]/sync-models/route.ts`, `src/app/api/oauth/[provider]/[action]/route.ts`.
- Combo/routing core: `src/app/api/combos/route.ts`, `src/app/api/combos/[id]/route.ts`, `src/app/api/combos/test/route.ts`, `src/app/api/combos/reorder/route.ts`, `src/app/api/combos/metrics/route.ts`, `src/app/api/routing/decisions/[requestId]/route.ts`.
- Ordinary outbound proxy: `src/app/api/settings/proxy/route.ts`, `src/app/api/settings/proxy/test/route.ts`, `src/app/api/settings/proxies/route.ts`.
- Usage/logs/route explain: `src/app/api/usage/call-logs/route.ts`, `src/app/api/usage/route-explain/[id]/route.ts`, `src/app/api/logs/export/route.ts`.
- Security/resilience/settings: `src/app/api/resilience/route.ts`, `src/app/api/resilience/reset/route.ts`, `src/app/api/resilience/model-cooldowns/route.ts`, `src/app/api/settings/authz-inventory/route.ts`, `src/app/api/settings/ip-filter/route.ts`.

Delete or make unreachable in later phases:

- MCP routes under `src/app/api/mcp/*`.
- A2A routes under `src/app/a2a/route.ts`, `src/app/api/a2a/*`, and `src/app/.well-known/agent.json/route.ts`.
- Cloud agent routes under `src/app/api/v1/agents/*` and `/api/cloud/*`.
- Agents/Skills/Plugins routes under `src/app/api/agent-skills/*`, `src/app/api/skills/*`, `src/app/api/plugins/*`, and `src/app/api/tools/agent-bridge/*`.
- Embedded services under `src/app/api/services/9router/*` and `src/app/api/services/cliproxy/*`.
- Compression/context routes under `src/app/api/compression/*`, `src/app/api/context/*`, and `src/app/api/settings/compression/*`.
- Webhooks/evals/files/batches/search under `src/app/api/webhooks/*`, `src/app/api/evals/*`, `src/app/api/v1/files/*`, `src/app/api/v1/batches/*`, and `src/app/api/v1/search/*`.
- Tunnels/MITM/traffic inspector under `src/app/api/tunnels/*`, `src/app/api/settings/mitm/*`, and `src/app/api/tools/traffic-inspector/*`.

Do not delete shared helpers or DB modules until the corresponding UI/API/runtime consumers are gone.

## CLI And OpenAPI Inventory

Hand-written CLI registry: `bin/cli/commands/registry.mjs`.

Core hand-written commands to preserve or keep equivalent:

- `chat`
- `models`
- `providers`
- `keys`
- `combo`
- `usage`
- `logs`
- `health`
- `status`
- settings/proxy-related access

Hand-written command imports to remove or disable later:

- `skills`
- `cloud`
- `eval`
- `webhooks`
- `compression`
- `files`
- `batches`
- `context-eng`
- `oneproxy`
- `mcp`
- `a2a`
- `tunnel`
- `plugin`

`bin/omniroute.mjs` independently supports `--mcp`; this bypasses ordinary command registry cleanup and must be removed or made unavailable when MCP is deleted.

Generated CLI registry: `bin/cli/api-commands/registry.mjs`.

Generated tags currently include removed surfaces such as `compression`, `embedded-services`, `cloud`, `agentbridge`, `traffic-inspector`, `agent-skills`, `memory`, `playground`, and `translator`. Phase 3 must regenerate the generated CLI from the cleaned `docs/openapi.yaml`.

OpenAPI currently still documents removed surfaces including:

- `/api/compression/*`
- `/api/context/*`
- `/api/services/9router/*`
- `/api/services/cliproxy/*`
- `/api/cloud/*`
- `/api/evals*`
- `/api/tools/agent-bridge/*`
- `/api/tools/traffic-inspector/*`
- `/api/agent-skills*`

OpenAPI is not the full route inventory. Many removed runtime routes do not appear in OpenAPI, so deletion cannot be driven by OpenAPI alone.

## Runtime Coupling Inventory

Core request handling is heavily coupled to features that are in the removal scope.

`open-sse/handlers/chatCore.ts` currently imports or invokes:

- Memory/skills injection through `injectMemoryAndSkills`.
- Skills interception through `handleToolCallExecution`.
- Plugin request and response hooks.
- Compression settings, compression combos, compression analytics, and proactive compression.
- Model aliasing through `resolveModelAlias`.
- Web search fallback conversion.

`src/sse/handlers/chat.ts` currently runs higher-level routing and delegates combo requests through `handleComboChat`. It also includes auto-combo and web-search routing paths.

`open-sse/services/combo.ts` currently owns core combo routing and fallback behavior, but also imports compression-related types and runs fallback compression logic. This file should not be deleted wholesale; Phase 2 needs to isolate and remove only removed-feature branches after Phase 1 has cut user-facing entry points.

MCP/A2A/Skills/Plugins runtime removal points include:

- `open-sse/mcp-server/server.ts`
- `open-sse/mcp-server/httpTransport.ts`
- `bin/mcp-server.mjs`
- `src/app/a2a/route.ts`
- `src/lib/a2a/*`
- `src/lib/skills/*`
- `src/lib/agentSkills/*`
- `src/app/.well-known/agent.json/route.ts`

Additional runtime startup and background coupling:

- `src/instrumentation-node.ts` starts background processors and embedded-service startup paths.
- `open-sse/services/batchProcessor.ts` owns batch polling and output-file processing.
- `src/lib/services/bootstrap.ts` and `src/lib/services/ServiceSupervisor.ts` own embedded service autostart and child-process supervision.
- `src/lib/webhookDispatcher.ts` is called from combo/quota paths; remove UI/API first and replace runtime call sites only with focused tests.
- `src/lib/evals/runtime.ts` and `open-sse/services/evalRouting.ts` are eval-specific but can influence routing decisions through persisted eval history.
- `src/mitm/*` and traffic-inspector modules include process, WebSocket, and capture state; remove public controls before deleting shared buffers or executor hooks.

## Core Gateway Protection Inventory

Do not remove these in Phase 1:

- Model routes under `src/app/api/v1/chat/completions/route.ts`, `src/app/api/v1/responses/route.ts`, `src/app/api/v1/embeddings/route.ts`, `src/app/api/v1/images/generations/route.ts`, `src/app/api/v1/images/edits/route.ts`, `src/app/api/v1/audio/speech/route.ts`, `src/app/api/v1/audio/transcriptions/route.ts`, `src/app/api/v1/videos/generations/route.ts`, `src/app/api/v1/music/generations/route.ts`, `src/app/api/v1/moderations/route.ts`, and `src/app/api/v1/rerank/route.ts`.
- Chat and response pipeline files: `src/sse/handlers/chat.ts`, `src/sse/handlers/chatHelpers.ts`, `open-sse/handlers/chatCore.ts`, and `open-sse/handlers/chatCore/*`.
- Executors, translators, proxy-aware fetch, stream utilities, request logging, usage tracking, and sanitized error helpers under `open-sse/executors/*`, `open-sse/translator/*`, and `open-sse/utils/*`.
- Provider connection and auth paths: `src/lib/db/providers.ts`, `src/lib/db/apiKeys.ts`, `src/app/api/providers/[id]/sync-models/route.ts`, `src/app/api/providers/[id]/test/route.ts`, `src/app/api/oauth/[provider]/[action]/route.ts`, and `src/lib/oauth/*`.
- API key policy enforcement in `src/shared/utils/apiKeyPolicy.ts`.
- Combo and resilience paths: `open-sse/services/combo.ts`, `open-sse/services/combo/*`, `open-sse/services/accountFallback.ts`, `open-sse/services/rateLimitManager.ts`, `open-sse/services/apiKeyRotator.ts`, `src/shared/utils/circuitBreaker.ts`, and `src/app/api/resilience/*`.
- Model alias and model-chain storage: `src/lib/db/models.ts`, `src/lib/db/modelComboMappings.ts`, `src/lib/db/upstreamProxy.ts`, `src/sse/services/model.ts`, and `src/app/api/models/route.ts`.
- Route explanation and observability: `src/lib/usage/routeExplain.ts`, `src/lib/usage/callLogs.ts`, `src/lib/usage/usageHistory.ts`, `src/lib/monitoring/providerHealthMatrix.ts`, and `src/app/api/usage/route-explain/[id]/route.ts`.
- Ordinary outbound proxy resolution and logging: `src/lib/db/proxies.ts`, `open-sse/utils/proxyFetch.ts`, `open-sse/utils/proxyDispatcher.ts`, `src/lib/proxyLogger.ts`, and `src/app/api/settings/proxy/*`.
- Guardrail and prompt-injection protections: `src/lib/guardrails/*`, `src/middleware/promptInjectionGuard.ts`, and the retained route wrappers that call them.

Core behavior that needs protection tests before deeper deletion:

- Chat Completions and Responses share the same `handleChat` path.
- Provider-scoped chat endpoint prepends provider/model routing metadata before entering the same gateway path.
- API key policy checks quotas, allowed models, allowed combos, allowed connections, budget, token limits, and rate limits.
- Model sync must not treat local catalog fallback as successful provider sync.
- Combo fallback must distinguish target-local failure, model lockout, account/key failure, provider breaker, and request-local exhaustion.
- Route explain currently derives evidence mainly from `call_logs`; deleting call-log writes breaks explanation.
- Health matrix is aggregated from call logs, connection status, model lockouts, rate limits, and key health rather than a single durable health table.
- Proxy resolution affects chat, OAuth, model sync, quota usage, images, audio, video, music, rerank, and provider tests.

## Proxy Boundary

Ordinary outbound proxy must be preserved.

Core proxy files:

- `src/lib/db/proxies.ts`
- `src/app/api/settings/proxy/route.ts`
- `src/app/api/settings/proxy/test/route.ts`
- `src/app/api/settings/proxies/route.ts`

Non-core proxy extensions to remove or separately evaluate:

- `src/lib/db/oneproxy.ts`
- 1proxy CLI command.
- Free proxy marketplace routes.
- `open-sse/utils/proxyFallback.ts` marketplace/free-proxy fallback branches, after confirming ordinary outbound proxy resolution remains intact.
- Relay deploy routes under `src/app/api/settings/proxy/*-deploy/route.ts`.
- Tunnel, MITM, TLS intercept, and traffic inspector surfaces.

## Test Impact Inventory

Tests tied to removed modules will need pruning or replacement after the corresponding code is removed:

- MCP, A2A, agent-skills, skills, plugins.
- Compression/context.
- Agent bridge, traffic inspector, tunnels, MITM.
- Webhooks, evals, files, batches, search.

Tests that should remain or be added as protection:

- Preserved `/v1/*` model invocation endpoints.
- Provider CRUD/test/sync/OAuth/API key persistence.
- Combo CRUD/test/reorder and model-chain fallback.
- Route explanation with selected/eligible/skipped candidates and stable reason codes.
- Upstream keyword skip for error bodies, non-streaming responses, and SSE chunks.
- Health isolation by `model + provider + account/key`.
- Ordinary outbound proxy resolution and proxy test.
- Usage/log writes, security policy, resilience settings, and retained dashboard navigation.

## Phase 1 Proposed Order

1. Start from `src/shared/constants/sidebarVisibility.ts` and remove or hide navigation for removed surfaces.
2. Remove standalone settings tabs and cards that do not serve the core gateway.
3. Remove or disable visible CLI commands for removed features, including the independent `--mcp` path.
4. Make removed API routes unreachable or remove route files only where they do not break core consumers.
5. Keep compression/search/runtime libraries in place during Phase 1 unless the core chat chain has a verified no-op path.
6. Run Phase 1 gates from `目标.md`: `npm run lint`, `npm run typecheck:core`, `npm run test:unit:ci`, and `npm run build`.

## Risks

- OpenAPI drift: preserved `videos`, `music`, and `images/edits` routes exist but are not currently represented in OpenAPI/generated CLI.
- CLI double exposure: hand-written commands, generated API commands, and `omniroute --mcp` are separate entry paths.
- Runtime coupling: compression, skills, plugin hooks, and web search fallback are inside the chat/combo path.
- Provider/OAuth coupling: cloud/import/embedded-service paths must be separated from core OAuth, refresh, provider test, and model sync paths.
- Proxy coupling: ordinary outbound proxy uses `proxy_registry` and `proxy_assignments`, while 1proxy/relay/tunnel/MITM are removal targets.
- Startup coupling: `instrumentation-node.ts` starts batch processing and embedded-service behavior; route deletion alone does not stop all background work.
- Event coupling: webhooks are best-effort, but combo/quota currently call dispatcher paths.
- Historical DB tables may remain temporarily; UI/API/runtime must stop consuming removed features before DB cleanup.
