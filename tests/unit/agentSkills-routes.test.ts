import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-agent-skills-410-"));
const ORIGINAL_DATA_DIR = process.env.DATA_DIR;

process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");

const listRoute = await import("../../src/app/api/agent-skills/route.ts");
const idRoute = await import("../../src/app/api/agent-skills/[id]/route.ts");
const rawRoute = await import("../../src/app/api/agent-skills/[id]/raw/route.ts");
const coverageRoute = await import("../../src/app/api/agent-skills/coverage/route.ts");
const generateRoute = await import("../../src/app/api/agent-skills/generate/route.ts");

async function resetStorage() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
  await settingsDb.updateSettings({ requireLogin: false });
}

async function assertRemoved(response: Response) {
  assert.equal(response.status, 410);
  const contentType = response.headers.get("content-type") ?? "";
  assert.match(contentType, /application\/json/);

  const body = (await response.json()) as {
    error?: { message?: string; type?: string };
    skills?: unknown;
    coverage?: unknown;
    generated?: unknown;
  };
  assert.match(body.error?.message ?? "", /Agent Skills API was removed/);
  assert.equal(body.error?.type, "invalid_request");
  assert.equal("skills" in body, false);
  assert.equal("coverage" in body, false);
  assert.equal("generated" in body, false);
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

test("agent skills list route is removed in the slim gateway build", async () => {
  await assertRemoved(await listRoute.GET(new Request("http://localhost/api/agent-skills")));
});

test("agent skills detail route is removed in the slim gateway build", async () => {
  await assertRemoved(
    await idRoute.GET(new Request("http://localhost/api/agent-skills/omni-providers"))
  );
});

test("agent skills raw route is removed in the slim gateway build", async () => {
  await assertRemoved(
    await rawRoute.GET(new Request("http://localhost/api/agent-skills/omni-providers/raw"))
  );
});

test("agent skills coverage route is removed in the slim gateway build", async () => {
  await assertRemoved(
    await coverageRoute.GET(new Request("http://localhost/api/agent-skills/coverage"))
  );
});

test("agent skills generate route is removed before parsing business payloads", async () => {
  await assertRemoved(
    await generateRoute.POST(
      new Request("http://localhost/api/agent-skills/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{",
      })
    )
  );
});
