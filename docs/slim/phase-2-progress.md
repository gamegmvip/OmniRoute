# OmniRoute Slim Phase 2 Progress

Date: 2026-06-30

Branch: `codex/slim-phase-0-inventory`

Scope: runtime/API entry convergence for removed MCP, Agent Skills, Skills, and Plugins surfaces. This phase disables selected API route entry points and stops route-level imports of removed runtimes while preserving core gateway endpoints and provider/combo/proxy paths.

## Completed

### Shared Removed Handler

- Added `src/lib/api/slimRemoved.ts`.
- The helper gates requests through `requireManagementAuth(request)` when a request is provided.
- Removed surfaces return HTTP 410 with a structured `createErrorResponse` body.
- The response message identifies the removed feature family and avoids raw stack or upstream error exposure.

### Agent Skills API

Converted these route handlers to slim-build 410 responses:

- `src/app/api/agent-skills/route.ts` - `GET`
- `src/app/api/agent-skills/[id]/route.ts` - `GET`
- `src/app/api/agent-skills/[id]/raw/route.ts` - `GET`
- `src/app/api/agent-skills/coverage/route.ts` - `GET`
- `src/app/api/agent-skills/generate/route.ts` - `POST`

These route files no longer import the Agent Skills catalog, raw skill fetcher, coverage calculator, or generator runtime.

### Skills API

Converted these route handlers to slim-build 410 responses:

- `src/app/api/skills/route.ts` - `GET`
- `src/app/api/skills/[id]/route.ts` - `DELETE`, `PUT`
- `src/app/api/skills/executions/route.ts` - `GET`, `POST`
- `src/app/api/skills/install/route.ts` - `POST`
- `src/app/api/skills/marketplace/route.ts` - `GET`
- `src/app/api/skills/marketplace/install/route.ts` - `POST`
- `src/app/api/skills/skillssh/route.ts` - `GET`
- `src/app/api/skills/skillssh/install/route.ts` - `POST`

These route files no longer import the Skills registry, executor, marketplace installer, or skills.sh install path.

### Plugins API

Converted these route handlers to slim-build 410 responses:

- `src/app/api/plugins/route.ts` - `OPTIONS`, `GET`, `POST`
- `src/app/api/plugins/scan/route.ts` - `OPTIONS`, `POST`
- `src/app/api/plugins/marketplace/route.ts` - `OPTIONS`, `GET`
- `src/app/api/plugins/[name]/route.ts` - `OPTIONS`, `GET`, `DELETE`
- `src/app/api/plugins/[name]/activate/route.ts` - `OPTIONS`, `POST`
- `src/app/api/plugins/[name]/deactivate/route.ts` - `OPTIONS`, `POST`
- `src/app/api/plugins/[name]/config/route.ts` - `OPTIONS`, `GET`, `PUT`

These route files no longer import plugin manager, scanner, marketplace route handlers, config mutation code, or worker activation paths.

### MCP API

Converted these route handlers to slim-build 410 responses:

- `src/app/api/mcp/status/route.ts` - `GET`
- `src/app/api/mcp/tools/route.ts` - `GET`
- `src/app/api/mcp/audit/route.ts` - `GET`
- `src/app/api/mcp/audit/stats/route.ts` - `GET`
- `src/app/api/mcp/sse/route.ts` - `GET`, `POST`
- `src/app/api/mcp/stream/route.ts` - `GET`, `POST`, `DELETE`

These route files no longer import MCP server status, tools, audit, SSE, or Streamable HTTP transport runtimes.

### Tests

- Replaced old Agent Skills and Skills route success-path tests with slim-build 410 negative tests.
- Added `tests/unit/slim-removed-routes.test.ts` to cover all changed route families and exported methods.
- Updated plugin route sanitization tests to assert route-level runtime disconnection and centralized sanitized 410 handling.
- Updated MCP management-auth hardening tests to verify the centralized helper enforces management auth for removed MCP routes.
- Updated skills.sh tests so library/schema behavior remains covered while API routes are verified as removed.
- Isolated plugin route import tests with temporary `DATA_DIR` to avoid touching the local user database.

## Removed Entry Matrix

| Capability       | Route families        | Phase 2 status                                             | Evidence                                                                                                           |
| ---------------- | --------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Agent Skills API | `/api/agent-skills/*` | HTTP 410, no route-level Agent Skills runtime imports      | `tests/unit/agentSkills-routes.test.ts`, `tests/unit/slim-removed-routes.test.ts`                                  |
| Skills API       | `/api/skills/*`       | HTTP 410, no route-level Skills registry/executor imports  | `tests/unit/skills-routes.test.ts`, `tests/unit/skills-skillssh.test.ts`, `tests/unit/slim-removed-routes.test.ts` |
| Plugins API      | `/api/plugins/*`      | HTTP 410, no route-level plugin manager/scanner imports    | `tests/unit/plugins-route-error-sanitization.test.ts`, `tests/unit/slim-removed-routes.test.ts`                    |
| MCP API          | `/api/mcp/*`          | HTTP 410, no route-level MCP transport/tools/audit imports | `tests/unit/management-auth-hardening.test.ts`, `tests/unit/slim-removed-routes.test.ts`                           |

## Core Protection Matrix

| Core capability                                                                                                                                                | Phase 2 protection                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `/v1/chat/completions`, `/v1/responses`, `/v1/models`, `/v1/embeddings`, `/v1/images`, `/v1/audio`, `/v1/videos`, `/v1/music`, `/v1/moderations`, `/v1/rerank` | Not touched in this phase.                                           |
| Provider management, OAuth/API key storage, and model sync                                                                                                     | Not touched in this phase.                                           |
| Provider model mapping, model aliases, combo routing, and fallback runtime                                                                                     | Not touched in this phase.                                           |
| Ordinary outbound proxy configuration and resolution                                                                                                           | Not touched in this phase.                                           |
| Usage, logs, security audit, route explain, resilience settings                                                                                                | Not touched in this phase.                                           |
| Deep Skills/Plugins/MCP libraries and DB modules                                                                                                               | Not physically deleted yet; route-level consumers were disconnected. |

## Runtime Consumer Audit

Phase 2 proves the listed API route entry points no longer execute removed business logic. It does not yet prove that every deep runtime consumer has been deleted.

Known remaining or deferred areas:

- OpenAPI, Dashboard API Explorer, generated CLI API commands, and CLI help/completion can still mention removed endpoint families until Phase 3.
- Dashboard direct pages for removed surfaces may still exist behind hidden navigation and need follow-up cleanup or redirects.
- MCP/Skills/Plugins runtime libraries, DB modules, tests, settings schema entries, and documentation are still present unless explicitly removed by later phases.
- Some core CLI command modules still contain MCP/skills command code; Phase 3 must reconcile CLI exposure with OpenAPI/generated commands and hand-written commands.
- Chat core and shared services may still contain plugin/skills hook references; they require separate targeted coverage before runtime deletion.

## Validation

Commands run:

```powershell
npx prettier --write tests/unit/agentSkills-routes.test.ts tests/unit/skills-routes.test.ts tests/unit/skills-skillssh.test.ts tests/unit/slim-removed-routes.test.ts tests/unit/plugins-route-error-sanitization.test.ts tests/unit/management-auth-hardening.test.ts tests/unit/plugins-api-routes.test.ts tests/unit/plugins-marketplace.test.ts
rg -n 'createSlimRemovedHandler|MCP API|Agent Skills API|Skills API|Plugins API' src/app/api/agent-skills src/app/api/skills src/app/api/plugins src/app/api/mcp src/lib/api/slimRemoved.ts
rg -n -e '@/lib/agentSkills' -e '@/lib/skills' -e '@/lib/plugins' -e '@omniroute/open-sse/mcp-server' -e 'pluginManager' -e 'skillRegistry' -e 'createMcp' -e 'handleMcp' src/app/api/agent-skills src/app/api/skills src/app/api/plugins src/app/api/mcp
node --import tsx/esm --test tests/unit/slim-removed-routes.test.ts tests/unit/agentSkills-routes.test.ts tests/unit/skills-routes.test.ts tests/unit/skills-skillssh.test.ts tests/unit/plugins-route-error-sanitization.test.ts tests/unit/management-auth-hardening.test.ts tests/unit/plugins-api-routes.test.ts tests/unit/plugins-marketplace.test.ts
git diff --check
npm run typecheck:core
npm run lint
```

Results:

- `npx prettier --write ...`: passed.
- `rg createSlimRemovedHandler...`: confirmed all changed route files use the shared removed handler.
- `rg` for route-level old runtime imports: returned no matches.
- Focused route tests: passed, 71 tests, 0 failures.
- First `node --import tsx/esm --test ...` attempt inside the sandbox failed with `spawn EPERM`; rerunning after command permission succeeded.
- `npm run typecheck:core`: passed.
- `npm run lint`: passed with exit code 0, 0 errors, 4088 existing warnings.
- Initial `git diff --check` found extra blank lines at EOF in small route files; those were removed before commit-time verification.

Not run in Phase 2:

- `npm run test:unit:ci`: deferred because Phase 1 already identified long-running Windows temp cleanup `EPERM` failures in unrelated SQLite-backed tests; focused Phase 2 coverage was run instead.
- `npm run test:integration`, `npm run test:vitest`, `npm run build`: deferred to keep Phase 2 scoped to route-level runtime entry convergence and because Phase 3 will touch docs/OpenAPI/generated CLI next.

## Risks And Deferred Work

- This phase uses 410 route shims rather than deleting all deep libraries. That is intentional: it prevents active API use while keeping shared code available until consumers are proven gone.
- OpenAPI and generated CLI are now known stale for these removed route families. Phase 3 must update `docs/openapi.yaml`, `src/app/docs/lib/openapi.generated.ts`, `bin/cli/api-commands/*`, CLI help/completion, docs, and i18n.
- Some tests still cover pure library behavior for plugins and skills. Those libraries are not final product entry points, but later phases should delete or re-scope them when runtime consumers are removed.
- `OPTIONS` on plugin routes currently returns the same 410 response without a `Request` object, so management auth is not applied to OPTIONS. This is acceptable for this phase because it does not execute business logic, but Phase 3/4 can decide whether to remove the routes entirely or add a dedicated CORS removed response.
- UI screenshot evidence was not captured in Phase 2; the affected API surfaces were validated through unit tests and static source checks.
