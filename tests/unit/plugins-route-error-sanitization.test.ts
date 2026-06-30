import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function readRoute(rel: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
}

const PLUGIN_ROUTES: Array<{ rel: string; label: string }> = [
  { rel: "src/app/api/plugins/route.ts", label: "GET+POST /api/plugins" },
  { rel: "src/app/api/plugins/scan/route.ts", label: "POST /api/plugins/scan" },
  { rel: "src/app/api/plugins/[name]/route.ts", label: "GET+DELETE /api/plugins/[name]" },
  {
    rel: "src/app/api/plugins/[name]/activate/route.ts",
    label: "POST /api/plugins/[name]/activate",
  },
  {
    rel: "src/app/api/plugins/[name]/deactivate/route.ts",
    label: "POST /api/plugins/[name]/deactivate",
  },
  {
    rel: "src/app/api/plugins/[name]/config/route.ts",
    label: "GET+PUT /api/plugins/[name]/config",
  },
  {
    rel: "src/app/api/plugins/marketplace/route.ts",
    label: "GET /api/plugins/marketplace",
  },
];

for (const { rel, label } of PLUGIN_ROUTES) {
  test(`${label}: uses the slim removed handler instead of plugin runtime code`, () => {
    const src = readRoute(rel);

    assert.match(src, /createSlimRemovedHandler/, `${rel}: must use createSlimRemovedHandler`);
    assert.match(src, /Plugins API/, `${rel}: must identify the removed Plugins API surface`);
    assert.doesNotMatch(src, /@\/lib\/plugins/, `${rel}: must not import plugin runtime modules`);
    assert.doesNotMatch(
      src,
      /pluginManager|scanPlugins|loadPlugin/,
      `${rel}: plugin runtime must not run`
    );
  });

  test(`${label}: does not expose raw err.message or err.stack`, () => {
    const src = readRoute(rel);
    assert.doesNotMatch(src, /err\.message|error\.message|err\.stack|error\.stack/);
    assert.doesNotMatch(src, /NextResponse\.json\(\s*\{[^}]*error:/s);
  });
}

test("slim removed helper sanitizes plugin route errors through createErrorResponse", () => {
  const src = readRoute("src/lib/api/slimRemoved.ts");
  assert.match(src, /from "@\/lib\/api\/errorResponse"/);
  assert.match(src, /createErrorResponse\(/);
  assert.match(src, /status:\s*410/);
});

test("all /api/plugins route files are covered by this test suite", () => {
  const pluginsApiDir = path.join(REPO_ROOT, "src/app/api/plugins");
  const found: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name === "route.ts") {
        found.push(path.relative(REPO_ROOT, full).replace(/\\/g, "/"));
      }
    }
  }

  walk(pluginsApiDir);
  found.sort();

  const covered = PLUGIN_ROUTES.map((r) => r.rel).sort();
  assert.deepEqual(found, covered);
});
