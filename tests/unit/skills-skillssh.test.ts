import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-skillssh-"));
const ORIGINAL_DATA_DIR = process.env.DATA_DIR;

process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");
const { searchSkillsSh, fetchSkillMd, SkillsShSearchResponseSchema, SkillsShSkillSchema } =
  await import("../../src/lib/skills/skillssh.ts");
const searchRoute = await import("../../src/app/api/skills/skillssh/route.ts");
const installRoute = await import("../../src/app/api/skills/skillssh/install/route.ts");

const originalFetch = globalThis.fetch;

function resetStorage() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
  core.getDbInstance();
}

async function assertRemoved(response: Response) {
  assert.equal(response.status, 410);
  const body = (await response.json()) as { error?: { message?: string; type?: string } };
  assert.match(body.error?.message ?? "", /Skills API was removed/);
  assert.equal(body.error?.type, "invalid_request");
}

test.beforeEach(async () => {
  resetStorage();
  await settingsDb.updateSettings({ requireLogin: false });
  globalThis.fetch = originalFetch;
});

test.after(() => {
  core.resetDbInstance();
  globalThis.fetch = originalFetch;
  if (ORIGINAL_DATA_DIR === undefined) {
    delete process.env.DATA_DIR;
  } else {
    process.env.DATA_DIR = ORIGINAL_DATA_DIR;
  }
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
});

test("SkillsShSkillSchema parses a valid skill object", () => {
  const result = SkillsShSkillSchema.parse({
    id: "supabase/agent-skills/supabase-postgres",
    skillId: "supabase-postgres",
    name: "Supabase Postgres",
    installs: 42,
    source: "supabase/agent-skills",
  });
  assert.equal(result.id, "supabase/agent-skills/supabase-postgres");
  assert.equal(result.installs, 42);
});

test("SkillsShSkillSchema defaults installs to 0 when missing", () => {
  const result = SkillsShSkillSchema.parse({
    id: "x/y/z",
    skillId: "z",
    name: "Z Skill",
    source: "x/y",
  });
  assert.equal(result.installs, 0);
});

test("SkillsShSearchResponseSchema parses a full response", () => {
  const result = SkillsShSearchResponseSchema.parse({
    query: "postgres",
    searchType: "text",
    skills: [{ id: "a/b/c", skillId: "c", name: "C", source: "a/b" }],
    count: 1,
    duration_ms: 50,
  });
  assert.equal(result.skills.length, 1);
  assert.equal(result.count, 1);
});

test("SkillsShSearchResponseSchema defaults skills to empty array", () => {
  const result = SkillsShSearchResponseSchema.parse({});
  assert.deepEqual(result.skills, []);
});

test("searchSkillsSh returns parsed results on success", async () => {
  const mockPayload = {
    query: "test",
    searchType: "text",
    skills: [
      {
        id: "owner/repo/skill-a",
        skillId: "skill-a",
        name: "Skill A",
        installs: 10,
        source: "owner/repo",
      },
    ],
    count: 1,
    duration_ms: 12,
  };

  globalThis.fetch = async (url) => {
    assert.ok(url.includes("skills.sh/api/search"));
    assert.ok(url.includes("q=test"));
    return new Response(JSON.stringify(mockPayload), { status: 200 });
  };

  const result = await searchSkillsSh("test", 10);
  assert.equal(result.skills.length, 1);
  assert.equal(result.skills[0].skillId, "skill-a");
});

test("searchSkillsSh throws on non-ok response", async () => {
  globalThis.fetch = async () => new Response("Server Error", { status: 500 });

  await assert.rejects(
    () => searchSkillsSh("fail"),
    (err) => (err as Error).message.includes("skills.sh API error: 500")
  );
});

test("fetchSkillMd returns SKILL.md content on success", async () => {
  const mdContent = "# My Skill\nDoes things.";
  globalThis.fetch = async (url) => {
    const u = new URL(url.toString());
    assert.equal(u.hostname, "raw.githubusercontent.com");
    assert.ok(u.pathname.includes("/owner/repo/main/skills/my-skill/SKILL.md"));
    return new Response(mdContent, { status: 200 });
  };

  const result = await fetchSkillMd("owner/repo", "my-skill");
  assert.equal(result, mdContent);
});

test("fetchSkillMd throws on 404", async () => {
  globalThis.fetch = async () => new Response("Not Found", { status: 404 });

  await assert.rejects(
    () => fetchSkillMd("owner/repo", "missing-skill"),
    (err) => (err as Error).message.includes("Failed to fetch SKILL.md: 404")
  );
});

test("skillssh search route is removed in the slim gateway build", async () => {
  globalThis.fetch = async () => {
    throw new Error("removed route should not call skills.sh");
  };

  const req = new Request("http://localhost/api/skills/skillssh?q=docker&limit=10");
  await assertRemoved(await searchRoute.GET(req));
});

test("skillssh install route is removed in the slim gateway build", async () => {
  globalThis.fetch = async () => {
    throw new Error("removed route should not fetch SKILL.md");
  };

  const req = new Request("http://localhost/api/skills/skillssh/install", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "docker-best-practices",
      description: "Docker best practices skill",
      source: "owner/repo",
      skillId: "docker-best-practices",
    }),
  });

  await assertRemoved(await installRoute.POST(req));
});
