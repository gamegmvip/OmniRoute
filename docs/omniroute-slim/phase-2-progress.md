# OmniRoute Slim Phase 2 Progress

Phase 2 focused on disabling runtime/API entry points for removed platform features while keeping
the core model gateway surfaces untouched.

## Local Generation Constraint

On 2026-07-02 the user explicitly requested: do not generate locally, and do not do local
generation in later phases. From this point forward, do not run local commands that create build or
generated artifacts in this workspace, including:

- `npm run build`
- `npm run prebuild:docs`
- `npm run build:cli-api`
- OpenAPI / generated CLI regeneration commands

Use non-emitting checks locally (`typecheck`, `lint`, route/source scans, targeted unit tests). Any
required build/OpenAPI/CLI generation gate must be recorded as deferred to CI, a remote build
environment, or a future explicit user override.

The interrupted local build artifacts from this phase were cleaned:

- `.build/next`
- `.build/next-build-profile`

## Completed

### Removed Feature API Responses

Added a shared removed-feature helper:

- `src/app/api/_removedFeature.ts`

Converted 258 changed `src/app/api/**` and `src/app/a2a/**` route handlers to uniform removed
feature responses. These routes now return a 410 `feature_removed` JSON body, with HEAD/OPTIONS
helpers where applicable.

Covered categories include:

- MCP HTTP/SSE/stream/status/audit/tools routes.
- A2A, ACP, agent skills, skills, plugins, and agent bridge routes.
- Compression, context, memory, gamification, webhooks, evals, batches, files, search, translator,
  playground, middleware hook, relay token, tunnel, MITM, traffic inspector, embedded service, and
  removed proxy marketplace/deploy routes.
- Removed `/api/v1` extension routes: agents, batches, files, search, web fetch, VS Code bridge,
  ChatGPT Web image, Antigravity helper, and WS bridge.

### Startup Runtime No-ops

Disabled removed startup/runtime initialization:

- `src/server-init.ts`
  - Removed skills registration / executor startup.
  - Removed plugin manager startup loading.
- `src/instrumentation-node.ts`
  - Removed skills registration.
  - Removed batch processor startup.
  - Removed embedded services and embedded WebSocket proxy startup.

### Chat Hot Path Cleanup

Kept the core chat path available while cutting removed runtime hooks out of the request path:

- `open-sse/handlers/chatCore.ts`
  - Removed runtime compression pipeline execution.
  - Removed custom skills/tool execution branch.
  - Removed memory extraction/writeback branch.
  - Removed local web-search fallback conversion.
  - Removed plugin onError dynamic import.
- `open-sse/handlers/chatCore/memorySkillsInjection.ts`
  - Returns the original body and `memorySettings: null`.
- `open-sse/handlers/chatCore/pluginOnRequest.ts`
  - Logs that plugin request hooks are disabled and never blocks or mutates requests.
- `open-sse/handlers/chatCore/pluginOnResponse.ts`
  - No-op.
- Compression/gamification/context telemetry helper modules now no-op rather than loading removed
  services on the hot path.

## Preserved Core Surfaces

The Phase 2 diff does not touch the retained model-call endpoints:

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

Model-compatible `/api/v1/messages`, `/api/v1/messages/count_tokens`, and `/api/v1/completions`
were intentionally left untouched pending a product decision.

## Verification

Commands run:

```bash
npm run typecheck:core
```

Result: passed.

```bash
npm run lint
```

Result: passed with existing warnings only (`0 errors, 4086 warnings`).

```bash
git diff --name-only | rg '^src/app/api/v1/(chat/completions|responses|models|embeddings|images|audio|videos|music|moderations|rerank|messages|completions)'
```

Result: no output; retained core/model-compatible endpoints were not changed by Phase 2.

```bash
rg -n 'services/compression|db/compression|adaptBodyForCompression|resolveCompressionSettings|CompressionConfig|RuntimeCompressionCombo|CompressionPipelineStep|resolveCompressionHeader|isBuiltinStackedPipeline|isStackedCompressionCombo|ensureEngineBreakdown|writeCompressionAnalytics|writeCompressionSkip|recordCompressionCacheStats|writeCavemanOutputAnalytics|emitOutputStyleTelemetry|getCombosCached|compressContext|estimateTokens|getTokenLimit|resolveComboContextLimit|isPromptCompressionRuntimeEnabled|runOnError|@/lib/plugins/hooks|handleToolCallExecution|extractFacts|resolveMemoryOwnerId|webSearchFallback' open-sse/handlers/chatCore.ts
```

Result: no output; removed compression/plugin/skills/memory/web-search runtime symbols are no
longer referenced by `chatCore.ts`.

```bash
(rg -l 'removedFeatureResponse|removedFeatureHeadResponse|removedFeatureOptionsResponse' src/app | Measure-Object).Count
```

Result: `258`.

## Build Status

`npm run build` was started during Phase 2 to verify the route changes. It reached static page
generation after a build-environment workaround, but the user then instructed that local generation
must stop and must not be done in later phases. The build process was terminated, generated local
artifacts were removed, and temporary build-script/runtime workaround edits were reverted.

Do not treat build as passed. Treat it as not locally executed under the active user constraint.

## Known Remaining Work

- Phase 3 still needs docs/OpenAPI/generated CLI cleanup, but generation must not be performed
  locally unless the user explicitly changes the constraint.
- Authz/access-scope route membership likely still advertises some removed surfaces and needs a
  Phase 3 scan.
- Historical DB migrations and DB modules remain in place; schema/module deletion is deferred until
  consumers are proven gone.
- OpenAPI/generated CLI artifacts may still expose deleted routes until Phase 3 synchronizes them.
- `.source/dynamic.ts` and `.source/source.config.mjs` show modified in the worktree with no
  intentional Phase 2 content change; do not stage them.
