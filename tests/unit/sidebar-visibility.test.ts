import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const sidebarVisibility = await import("../../src/shared/constants/sidebarVisibility.ts");
const repoRoot = join(import.meta.dirname, "../..");

function sectionItems(sectionId: string) {
  const section = sidebarVisibility.SIDEBAR_SECTIONS.find(
    (candidate) => candidate.id === sectionId
  );
  assert.ok(section, `expected ${sectionId} sidebar section to exist`);
  return sidebarVisibility.getSectionItems(section);
}

function visibleSidebarItemIds() {
  return sidebarVisibility.SIDEBAR_SECTIONS.flatMap((section) =>
    sidebarVisibility.getSectionItems(section).map((item) => item.id)
  );
}

test("slim sidebar exposes only retained product areas", () => {
  assert.deepEqual(
    sidebarVisibility.SIDEBAR_SECTIONS.map((section) => section.id),
    ["omni-proxy", "analytics", "monitoring", "configuration"]
  );

  assert.deepEqual(
    sectionItems("omni-proxy").map((item) => item.id),
    ["api-manager", "providers", "combos", "proxy"]
  );
  assert.deepEqual(
    sectionItems("analytics").map((item) => item.id),
    ["analytics"]
  );
  assert.deepEqual(
    sectionItems("monitoring").map((item) => item.id),
    ["activity", "logs"]
  );
  assert.deepEqual(
    sectionItems("configuration").map((item) => item.id),
    [
      "settings-general",
      "settings-appearance",
      "settings-routing",
      "settings-resilience",
      "settings-advanced",
      "settings-security",
    ]
  );
});

test("slim sidebar removes user-visible entries for removed surfaces", () => {
  const ids = new Set(visibleSidebarItemIds());
  for (const removedId of [
    "embedded-services",
    "combos-live",
    "context-settings",
    "context-combos",
    "compression-studio",
    "cli-code",
    "cli-agents",
    "acp-agents",
    "cloud-agents",
    "agent-bridge",
    "traffic-inspector",
    "api-endpoints",
    "webhooks",
    "analytics-compression",
    "analytics-search",
    "analytics-evals",
    "audit-mcp",
    "audit-a2a",
    "translator",
    "playground",
    "search-tools",
    "memory",
    "skills",
    "agent-skills",
    "mcp",
    "a2a",
    "plugins",
    "media",
    "batch",
    "batch-files",
    "settings-ai",
    "settings-access-tokens",
    "settings-feature-flags",
    "settings-sidebar",
  ]) {
    assert.equal(ids.has(removedId), false, `${removedId} must not be visible in slim nav`);
  }
});

test("sidebar visibility drops unknown stale entries from saved settings", () => {
  assert.equal(
    (sidebarVisibility.HIDEABLE_SIDEBAR_ITEM_IDS as readonly string[]).includes("auto-combo"),
    false
  );
  assert.deepEqual(sidebarVisibility.normalizeHiddenSidebarItems(["auto-combo" as any, "logs"]), [
    "logs",
  ]);
});

test("legacy settings tabs for removed surfaces redirect to retained pages", async () => {
  const settingsPage = await readFile(
    join(repoRoot, "src/app/(dashboard)/dashboard/settings/page.tsx"),
    "utf8"
  );
  const aiPage = await readFile(
    join(repoRoot, "src/app/(dashboard)/dashboard/settings/ai/page.tsx"),
    "utf8"
  );
  const featureFlagsPage = await readFile(
    join(repoRoot, "src/app/(dashboard)/dashboard/settings/feature-flags/page.tsx"),
    "utf8"
  );
  const sidebarPage = await readFile(
    join(repoRoot, "src/app/(dashboard)/dashboard/settings/sidebar/page.tsx"),
    "utf8"
  );
  const accessTokensPage = await readFile(
    join(repoRoot, "src/app/(dashboard)/dashboard/settings/access-tokens/page.tsx"),
    "utf8"
  );

  assert.match(settingsPage, /ai:\s*"\/dashboard\/settings\/general"/);
  assert.match(settingsPage, /featureFlags:\s*"\/dashboard\/settings\/general"/);
  assert.match(settingsPage, /sidebar:\s*"\/dashboard\/settings\/appearance"/);
  assert.match(aiPage, /redirect\("\/dashboard\/settings\/general"\)/);
  assert.match(featureFlagsPage, /redirect\("\/dashboard\/settings\/general"\)/);
  assert.match(sidebarPage, /redirect\("\/dashboard\/settings\/appearance"\)/);
  assert.match(accessTokensPage, /redirect\("\/dashboard\/api-manager"\)/);
});
