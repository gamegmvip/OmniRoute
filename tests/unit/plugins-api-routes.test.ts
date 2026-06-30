import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-plugins-api-routes-"));
const ORIGINAL_DATA_DIR = process.env.DATA_DIR;

process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");

function cleanup() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  if (ORIGINAL_DATA_DIR === undefined) {
    delete process.env.DATA_DIR;
  } else {
    process.env.DATA_DIR = ORIGINAL_DATA_DIR;
  }
}

process.once("exit", cleanup);

describe("plugin API routes", () => {
  describe("route modules exist", () => {
    it("main plugins route exports GET and POST", async () => {
      const mod = await import("../../src/app/api/plugins/route.ts");
      assert.equal(typeof mod.GET, "function");
      assert.equal(typeof mod.POST, "function");
    });

    it("[name] route exports GET and DELETE", async () => {
      const mod = await import("../../src/app/api/plugins/[name]/route.ts");
      assert.equal(typeof mod.GET, "function");
      assert.equal(typeof mod.DELETE, "function");
    });

    it("activate route exports POST", async () => {
      const mod = await import("../../src/app/api/plugins/[name]/activate/route.ts");
      assert.equal(typeof mod.POST, "function");
    });

    it("deactivate route exports POST", async () => {
      const mod = await import("../../src/app/api/plugins/[name]/deactivate/route.ts");
      assert.equal(typeof mod.POST, "function");
    });

    it("config route exports GET and PUT", async () => {
      const mod = await import("../../src/app/api/plugins/[name]/config/route.ts");
      assert.equal(typeof mod.GET, "function");
      assert.equal(typeof mod.PUT, "function");
    });

    it("scan route exports POST", async () => {
      const mod = await import("../../src/app/api/plugins/scan/route.ts");
      assert.equal(typeof mod.POST, "function");
    });
  });
});
