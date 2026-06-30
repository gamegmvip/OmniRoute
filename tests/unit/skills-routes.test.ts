import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-skills-410-"));
const ORIGINAL_DATA_DIR = process.env.DATA_DIR;

process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");

const skillsRoute = await import("../../src/app/api/skills/route.ts");
const skillByIdRoute = await import("../../src/app/api/skills/[id]/route.ts");
const executionsRoute = await import("../../src/app/api/skills/executions/route.ts");
const installRoute = await import("../../src/app/api/skills/install/route.ts");
const marketplaceRoute = await import("../../src/app/api/skills/marketplace/route.ts");
const marketplaceInstallRoute =
  await import("../../src/app/api/skills/marketplace/install/route.ts");

async function resetStorage() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
  await settingsDb.updateSettings({ requireLogin: false });
}

async function assertRemoved(response: Response) {
  assert.equal(response.status, 410);
  const body = (await response.json()) as {
    error?: { message?: string; type?: string };
    data?: unknown;
    items?: unknown;
    success?: unknown;
  };
  assert.match(body.error?.message ?? "", /Skills API was removed/);
  assert.equal(body.error?.type, "invalid_request");
  assert.equal("data" in body, false);
  assert.equal("items" in body, false);
  assert.equal("success" in body, false);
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

test("skills list route is removed in the slim gateway build", async () => {
  await assertRemoved(await skillsRoute.GET(new Request("http://localhost/api/skills")));
});

test("skills by-id mutation routes are removed in the slim gateway build", async () => {
  await assertRemoved(
    await skillByIdRoute.DELETE(new Request("http://localhost/api/skills/sk_pdf"))
  );
  await assertRemoved(
    await skillByIdRoute.PUT(
      new Request("http://localhost/api/skills/sk_pdf", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: true }),
      })
    )
  );
});

test("skills execution routes are removed in the slim gateway build", async () => {
  await assertRemoved(
    await executionsRoute.GET(new Request("http://localhost/api/skills/executions"))
  );
  await assertRemoved(
    await executionsRoute.POST(
      new Request("http://localhost/api/skills/executions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skillId: "sk_pdf" }),
      })
    )
  );
});

test("skills install and marketplace routes are removed in the slim gateway build", async () => {
  await assertRemoved(
    await installRoute.POST(
      new Request("http://localhost/api/skills/install", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "removed" }),
      })
    )
  );
  await assertRemoved(
    await marketplaceRoute.GET(new Request("http://localhost/api/skills/marketplace"))
  );
  await assertRemoved(
    await marketplaceInstallRoute.POST(
      new Request("http://localhost/api/skills/marketplace/install", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ packageId: "removed" }),
      })
    )
  );
});
