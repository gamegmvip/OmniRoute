# OmniRoute Slim Phase 3 Progress

Phase 3 aligned public API/CLI/docs metadata with the Slim target after Phase 2 disabled removed
runtime entry points. No local generation or build command was run in this phase.

## Local Generation Constraint

The active user instruction remains: do not generate locally, now or in later phases unless the user
explicitly authorizes a generation environment.

Not run locally in Phase 3:

- `npm run build`
- `npm run prebuild:docs`
- `npm run build:cli-api`
- OpenAPI/generated CLI regeneration
- Docker build

Generated artifacts that remain stale must be regenerated only in CI, a remote build environment,
or a future explicitly authorized environment.

## Completed

### OpenAPI Source Cleanup

Updated `docs/openapi.yaml` by hand:

- Removed removed platform/API groups from the source spec, including playground, memory,
  compression/context RTK, translator, embedded services, cloud/evals, agent bridge, traffic
  inspector, agent skills, and `/api/v1/ws`.
- Kept the retained model-call surfaces documented, including chat completions, responses, models,
  embeddings, images, audio, videos, music, moderations, and rerank.
- Added retained multimodal/helper endpoints that were missing from the slimmed spec:
  `/api/v1/images/edits`, `/api/v1/videos/generations`, `/api/v1/music/generations`, and
  `/api/v1/models/{model}`.
- Reduced tags to the retained core/API-management groups: Chat, Messages, Responses, Embeddings,
  Images, Audio, Videos, Music, Moderations, Rerank, Models, Providers, Provider Nodes, API Keys,
  Combos, Settings, Usage, OAuth, System, Pricing, Fallback, Telemetry, and Quota.

### CLI Metadata Cleanup

Updated active CLI registration surfaces without running the generator:

- `bin/cli/commands/audit.mjs`
  - Defaults to compliance audit.
  - `--source mcp` now fails with a clear removed-feature message instead of calling removed MCP
    audit routes.
- `bin/cli/commands/combo.mjs`
  - Removed the MCP-backed `combo suggest` command.
- `bin/cli/commands/completion.mjs`
  - Removed completion entries for removed command groups such as MCP, A2A, memory, skills, tunnel,
    `combo suggest`, and stale `open` resources.
  - `completion refresh` now falls back from `/api/models` to `/api/v1/models`.
- `bin/cli/api-commands/system.mjs`
  - Removed the still-registered generated eval API commands. This is a manual synchronization
    because local generated CLI regeneration is prohibited.

The top-level manual CLI registry already does not register removed command files such as
`mcp.mjs`, `a2a.mjs`, `memory.mjs`, `skills.mjs`, `compression.mjs`, `eval.mjs`, `cloud.mjs`,
`plugin.mjs`, `tunnel.mjs`, `webhooks.mjs`, `files.mjs`, `batches.mjs`, or `translator.mjs`.

### Docs App Metadata Cleanup

Updated docs app surfaces:

- `src/app/docs/page.tsx`
  - Removed compression-first product copy.
- `src/app/docs/layout.tsx`
  - Removed removed docs groups from the visible tech docs list.
- `.source/source.config.mjs`
  - Removed the compression docs glob from docs source discovery.

### Route/Auth Metadata Cleanup

Updated public/security metadata to stop treating removed surfaces as active capabilities:

- `src/shared/constants/endpointCategories.ts`
  - Removed removed endpoint categories for search, batches, files, web fetch, and agents.
- `src/server/authz/routeGuard.ts`
  - Removed local-only/spawn metadata for removed MCP, embedded service, agent bridge, traffic
    inspector, plugin, and headroom routes.
  - Cleared local-only management-scope bypass prefixes.
- `src/server/authz/accessScopes.ts`
  - Removed admin scope prefixes for `/api/services` and `/api/mcp`.
- `src/server/authz/types.ts`
  - Removed `client_api_mcp`.
- `src/server/authz/policies/management.ts`
  - Reworded MCP-specific local bypass comments to generic Slim-era local-only bypass language.

## Verification

Commands run locally, all non-generating:

```bash
rg -n "^  /(api/(playground|memory|compression|context/rtk|translator|cli-tools|services|cloud|evals|tools/agent-bridge|tools/traffic-inspector|agent-skills)|api/v1/(ws|agents|files|batches|search|web/fetch)):" docs/openapi.yaml
```

Result: no output. Removed route prefixes are absent from `docs/openapi.yaml`.

```bash
rg -n "get-api-evals|post-api-evals|/api/evals|evals" bin/cli/api-commands/system.mjs bin/cli/api-commands/registry.mjs bin/cli/commands/registry.mjs
```

Result: no output. Active CLI registration no longer exposes eval API commands.

```bash
node -e "const YAML=require('yaml');const fs=require('fs');const doc=YAML.parse(fs.readFileSync('docs/openapi.yaml','utf8')); console.log(Object.keys(doc.paths).length);"
```

Result: `111`. The OpenAPI source parses successfully.

```bash
rg -n "/api/v1/ws|agentbridge|agent-skills|compression|memory|evals|mcp|a2a" src/app/docs/lib/openapi.generated.ts bin/cli/api-commands/registry.mjs bin/cli/api-commands/system.mjs
```

Result: `src/app/docs/lib/openapi.generated.ts` still contains `/api/v1/ws`. This is a known stale
generated artifact and was not regenerated locally because of the active user constraint.

```bash
npm run typecheck:core
```

Result: passed.

```bash
npm run lint
```

Result: passed with existing warnings only (`0 errors, 4086 warnings`).

## Generated Artifact Status

Stale/deferred:

- `src/app/docs/lib/openapi.generated.ts`
  - Still contains stale `/api/v1/ws` generated data.
  - Must be regenerated from `docs/openapi.yaml` in CI/remote/explicitly authorized generation.
- `bin/cli/api-commands/*`
  - `registry.mjs` only registers retained core-ish API tags.
  - Unregistered generated files for removed groups still exist on disk, such as agent bridge,
    traffic inspector, memory, embedded services, compression, and agent skills.
  - Because they are not registered, they are not active CLI commands, but they should be removed or
    regenerated in the authorized generation gate.

## Not Completed In This Phase

- README and broad docs cleanup is not complete. High-priority remaining docs include README,
  docs index/reference/guides/architecture pages, feature flag docs, provider reference docs, and
  CLI reference docs.
- Sidebar/feature flag/provider catalog cleanup remains for Phase 4.
- Generated OpenAPI docs module and generated CLI command files were not regenerated locally.
- Runtime build/dev/Docker validation was not run locally.
- DB modules, historical migrations, and generated command files for unregistered removed groups
  were not physically deleted in this phase.
