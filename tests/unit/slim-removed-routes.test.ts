import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-slim-routes-410-"));
const ORIGINAL_DATA_DIR = process.env.DATA_DIR;

process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");

const ROUTES = [
  {
    label: "Agent Skills API",
    expected: /Agent Skills API was removed/,
    handlers: [
      {
        method: "GET",
        mod: await import("../../src/app/api/agent-skills/route.ts"),
        url: "http://localhost/api/agent-skills",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/agent-skills/[id]/route.ts"),
        url: "http://localhost/api/agent-skills/example",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/agent-skills/[id]/raw/route.ts"),
        url: "http://localhost/api/agent-skills/example/raw",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/agent-skills/coverage/route.ts"),
        url: "http://localhost/api/agent-skills/coverage",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/agent-skills/generate/route.ts"),
        url: "http://localhost/api/agent-skills/generate",
        body: { dryRun: true },
      },
    ],
  },
  {
    label: "Skills API",
    expected: /Skills API was removed/,
    handlers: [
      {
        method: "GET",
        mod: await import("../../src/app/api/skills/route.ts"),
        url: "http://localhost/api/skills",
      },
      {
        method: "DELETE",
        mod: await import("../../src/app/api/skills/[id]/route.ts"),
        url: "http://localhost/api/skills/example",
      },
      {
        method: "PUT",
        mod: await import("../../src/app/api/skills/[id]/route.ts"),
        url: "http://localhost/api/skills/example",
        body: { enabled: true },
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/skills/executions/route.ts"),
        url: "http://localhost/api/skills/executions",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/skills/executions/route.ts"),
        url: "http://localhost/api/skills/executions",
        body: { skillId: "example" },
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/skills/install/route.ts"),
        url: "http://localhost/api/skills/install",
        body: { name: "example" },
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/skills/marketplace/route.ts"),
        url: "http://localhost/api/skills/marketplace",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/skills/marketplace/install/route.ts"),
        url: "http://localhost/api/skills/marketplace/install",
        body: { packageId: "example" },
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/skills/skillssh/route.ts"),
        url: "http://localhost/api/skills/skillssh?q=test",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/skills/skillssh/install/route.ts"),
        url: "http://localhost/api/skills/skillssh/install",
        body: { name: "example" },
      },
    ],
  },
  {
    label: "Plugins API",
    expected: /Plugins API was removed/,
    handlers: [
      {
        method: "GET",
        mod: await import("../../src/app/api/plugins/route.ts"),
        url: "http://localhost/api/plugins",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/plugins/route.ts"),
        url: "http://localhost/api/plugins",
        body: { name: "example" },
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/plugins/[name]/route.ts"),
        url: "http://localhost/api/plugins/example",
      },
      {
        method: "DELETE",
        mod: await import("../../src/app/api/plugins/[name]/route.ts"),
        url: "http://localhost/api/plugins/example",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/plugins/[name]/activate/route.ts"),
        url: "http://localhost/api/plugins/example/activate",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/plugins/[name]/deactivate/route.ts"),
        url: "http://localhost/api/plugins/example/deactivate",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/plugins/[name]/config/route.ts"),
        url: "http://localhost/api/plugins/example/config",
      },
      {
        method: "PUT",
        mod: await import("../../src/app/api/plugins/[name]/config/route.ts"),
        url: "http://localhost/api/plugins/example/config",
        body: { config: {} },
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/plugins/marketplace/route.ts"),
        url: "http://localhost/api/plugins/marketplace",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/plugins/scan/route.ts"),
        url: "http://localhost/api/plugins/scan",
      },
    ],
  },
  {
    label: "MCP API",
    expected: /MCP API was removed/,
    handlers: [
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/status/route.ts"),
        url: "http://localhost/api/mcp/status",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/tools/route.ts"),
        url: "http://localhost/api/mcp/tools",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/audit/route.ts"),
        url: "http://localhost/api/mcp/audit",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/audit/stats/route.ts"),
        url: "http://localhost/api/mcp/audit/stats",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/sse/route.ts"),
        url: "http://localhost/api/mcp/sse",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/mcp/sse/route.ts"),
        url: "http://localhost/api/mcp/sse",
      },
      {
        method: "GET",
        mod: await import("../../src/app/api/mcp/stream/route.ts"),
        url: "http://localhost/api/mcp/stream",
      },
      {
        method: "POST",
        mod: await import("../../src/app/api/mcp/stream/route.ts"),
        url: "http://localhost/api/mcp/stream",
      },
      {
        method: "DELETE",
        mod: await import("../../src/app/api/mcp/stream/route.ts"),
        url: "http://localhost/api/mcp/stream",
      },
    ],
  },
];

async function resetStorage() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
  await settingsDb.updateSettings({ requireLogin: false });
}

function makeRequest(method: string, url: string, body?: unknown): Request {
  return new Request(url, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function callHandler(entry: {
  method: string;
  mod: Record<string, unknown>;
  url: string;
  body?: unknown;
}) {
  const handler = entry.mod[entry.method] as ((request: Request) => Promise<Response>) | undefined;
  assert.equal(typeof handler, "function", `${entry.method} ${entry.url} should export a handler`);
  return handler(makeRequest(entry.method, entry.url, entry.body));
}

test.beforeEach(async () => {
  await resetStorage();
});

test.after(() => {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  if (ORIGINAL_DATA_DIR === undefined) {
    delete process.env.DATA_DIR;
  } else {
    process.env.DATA_DIR = ORIGINAL_DATA_DIR;
  }
});

for (const routeFamily of ROUTES) {
  test(`${routeFamily.label} routes return slim-build 410 responses`, async () => {
    for (const handler of routeFamily.handlers) {
      const response = await callHandler(handler);
      assert.equal(response.status, 410, `${handler.method} ${handler.url}`);
      assert.notEqual(response.headers.get("content-type"), "text/event-stream");

      const body = (await response.json()) as { error?: { message?: string; type?: string } };
      assert.match(body.error?.message ?? "", routeFamily.expected, handler.url);
      assert.equal(body.error?.type, "invalid_request", handler.url);
    }
  });
}
