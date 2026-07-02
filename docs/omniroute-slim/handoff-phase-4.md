# OmniRoute Slim Handoff: Phase 4

Phase 3 cleaned OpenAPI source, active CLI metadata, docs app metadata, and authz/route metadata
after Phase 2 disabled removed runtime routes. Phase 4 should focus on product/docs/catalog cleanup
that still advertises or exposes removed capabilities.

## Hard Constraint: No Local Generation

The user explicitly instructed: do not generate locally, now or in later phases.

Do not run local commands that write build or generated artifacts in this workspace, including:

- `npm run build`
- `npm run prebuild:docs`
- `npm run build:cli-api`
- OpenAPI/generated CLI generation commands
- Docker build

Use non-emitting local checks only. Generated artifacts must be synchronized in CI, a remote build
environment, or a future explicitly authorized environment. Record skipped generation/build gates in
the progress document.

## Current State

Completed by Phase 3:

- `docs/openapi.yaml` parses and now has 111 paths.
- Removed OpenAPI source path groups for removed platform features.
- Active generated CLI registry no longer registers removed generated tag groups.
- Active `system` generated CLI commands no longer expose eval API commands.
- Manual CLI registry does not register removed command files for MCP, A2A, memory, skills,
  compression, evals, cloud, plugins, tunnels, webhooks, files, batches, or translator.
- Docs app copy/listing no longer highlights compression docs.
- Route/authz metadata no longer gives removed MCP/services/agent/tool routes active local-only or
  admin-scope membership.

Known stale generated artifacts:

- `src/app/docs/lib/openapi.generated.ts` still contains `/api/v1/ws`.
- `bin/cli/api-commands/*` still contains unregistered generated files for removed groups. They are
  not active through `bin/cli/api-commands/registry.mjs`, but the files should be deleted or
  regenerated in the authorized generation gate.

## Phase 4 Goals

1. Clean public docs that still advertise removed modules.
2. Clean sidebar/navigation/feature flag constants that still expose removed product surfaces.
3. Clean provider catalog and provider reference boundaries for removed service kinds without
   breaking retained provider connection/model sync/OAuth/proxy behavior.
4. Keep retained endpoints and core model routing untouched unless the change directly improves the
   retained gateway contract.
5. Produce progress and next handoff docs, then commit the phase.

## High-Priority Docs To Audit

Start with source-verified edits. Do not document new counts/names without grepping source first.

- `README.md`
- `docs/README.md`
- `docs/comparison/OMNIROUTE_VS_ALTERNATIVES.md`
- `docs/reference/API_REFERENCE.md`
- `docs/reference/CLI-TOOLS.md`
- `docs/reference/ENVIRONMENT.md`
- `docs/reference/FEATURE_FLAGS.md`
- `docs/reference/PROVIDER_REFERENCE.md`
- `docs/guides/*`
- `docs/architecture/*`

Remove or mark unavailable references to MCP, A2A, agents, Skills, plugins, cloud agents, embedded
services, compression/context studio, webhooks, evals, files, batches, search, tunnels, MITM,
traffic inspector, memory studio, translator/playground, gamification, and generated CLI groups.

Preserve documentation for:

- Core model APIs: chat completions, responses, models, embeddings, images, audio, videos, music,
  moderations, rerank.
- Provider management, OAuth/API key storage, provider tests, model sync, model visibility.
- Model alias, upstream model mapping, model-chain/provider fallback order.
- Combo routing and route explain.
- Upstream keyword skip.
- Proxy configuration, usage/logs, auth/security/resilience, and general settings.

## High-Priority Code Metadata To Audit

Recommended files:

- `src/shared/constants/sidebarGroupVisibility.ts`
- `src/shared/constants/sidebarVisibility.ts`
- `src/shared/constants/featureFlagDefinitions.ts`
- `src/shared/constants/providers.ts`
- `src/lib/providers/catalog.ts`
- `src/shared/constants/providers/upstream-proxy.ts`
- `src/app/api/providers/test-batch/route.ts`

Be conservative with provider catalog edits:

- Remove only catalog/provider entries that are purely removed platform/service surfaces.
- Do not remove retained provider connection support, model sync, OAuth/API key providers, proxy
  assignment, combo targets, or model alias/upstream model mapping.
- If a provider name is shared by both removed agent tooling and retained model gateway usage,
  split the UI/category wording rather than deleting the retained provider path.

## Suggested Non-Generating Checks

Use scans first:

```bash
rg -n "MCP|A2A|agent|Agents|Skills|plugins|cloud agents|embedded services|compression|webhooks|evals|files|batches|search|tunnels|MITM|traffic inspector|memory studio|translator|playground|gamification" README.md docs src/shared/constants src/lib/providers
```

```bash
rg -n "/api/(mcp|a2a|memory|compression|services|evals|tools/agent-bridge|tools/traffic-inspector|agent-skills)|/api/v1/(agents|files|batches|search|web/fetch|ws)" README.md docs src/shared/constants src/lib/providers
```

Check retained endpoint files are not changed accidentally:

```bash
git diff --name-only | rg "^src/app/api/v1/(chat/completions|responses|models|embeddings|images|audio|videos|music|moderations|rerank|messages|completions)"
```

OpenAPI source checks from Phase 3 should still pass:

```bash
rg -n "^  /(api/(playground|memory|compression|context/rtk|translator|cli-tools|services|cloud|evals|tools/agent-bridge|tools/traffic-inspector|agent-skills)|api/v1/(ws|agents|files|batches|search|web/fetch)):" docs/openapi.yaml
node -e "const YAML=require('yaml');const fs=require('fs');const doc=YAML.parse(fs.readFileSync('docs/openapi.yaml','utf8')); console.log(Object.keys(doc.paths).length);"
```

Run if time and if they remain non-generating in the current environment:

```bash
npm run typecheck:core
npm run lint
```

Do not run local build, OpenAPI generation, CLI generation, or Docker build.

## Phase 4 Exit Criteria

- Progress doc and next handoff doc are updated.
- No local generation/build commands are run.
- README/docs/sidebar/feature flag/provider catalog surfaces no longer intentionally advertise
  removed modules.
- Retained model API/provider/combo/proxy/usage/log/security/resilience capabilities remain
  documented and untouched.
- Generated-artifact drift is recorded rather than silently claimed as fixed.
- Commit is created for the phase.
