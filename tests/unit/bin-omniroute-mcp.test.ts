import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { platform } from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

describe("bin/omniroute.mjs MCP path handling", () => {
  it("pathToFileURL converts Windows paths to valid file:// URLs", () => {
    if (platform() !== "win32") {
      // Skip on non-Windows platforms
      return;
    }

    const testPath = "C:\\Users\\test\\projects\\OmniRoute\\bin\\mcp-server.mjs";
    const fileUrl = pathToFileURL(testPath);

    assert.ok(fileUrl.href.startsWith("file:///"), "URL should start with file:///");
    assert.ok(fileUrl.href.includes("C:/"), "Windows drive letter should be converted");
    assert.ok(!fileUrl.href.includes("\\"), "Backslashes should be converted to forward slashes");
    assert.ok(fileUrl.href.endsWith("mcp-server.mjs"), "Filename should be preserved");
  });

  it("pathToFileURL converts Unix paths to valid file:// URLs", () => {
    if (platform() === "win32") {
      // Skip on Windows
      return;
    }

    const testPath = "/home/user/projects/OmniRoute/bin/mcp-server.mjs";
    const fileUrl = pathToFileURL(testPath);

    assert.ok(fileUrl.href.startsWith("file:///"), "URL should start with file:///");
    assert.ok(fileUrl.href.endsWith("mcp-server.mjs"), "Filename should be preserved");
  });

  it("pathToFileURL handles relative paths correctly", () => {
    const relativePath = join("bin", "mcp-server.mjs");
    const absolutePath = join(process.cwd(), relativePath);
    const fileUrl = pathToFileURL(absolutePath);

    assert.ok(fileUrl.href.startsWith("file:///"), "URL should start with file:///");
    assert.ok(fileUrl.href.endsWith("mcp-server.mjs"), "Filename should be preserved");
  });

  it("pathToFileURL result can be used with dynamic import", async () => {
    // This test verifies that the URL format is compatible with import()
    const testPath = join(process.cwd(), "package.json");
    const fileUrl = pathToFileURL(testPath);

    // Verify the URL is valid for import (we use a JSON file as a safe test)
    assert.ok(fileUrl.href.startsWith("file:///"), "URL should be valid for import");
    const parsedUrl = new URL(fileUrl.href);
    assert.equal(parsedUrl.protocol, "file:", "URL should be parseable");
  });

  it("omniroute --mcp exits without starting the MCP server in slim build", async () => {
    try {
      await execFileAsync(process.execPath, ["bin/omniroute.mjs", "--mcp"], {
        cwd: process.cwd(),
        env: {
          ...process.env,
          OMNIROUTE_CLI_SKIP_REPO_ENV: "1",
          OMNIROUTE_NO_UPDATE_NOTIFIER: "1",
        },
        timeout: 15_000,
      });
      assert.fail("expected --mcp to exit non-zero");
    } catch (error: any) {
      assert.equal(error.code, 2);
      assert.match(String(error.stderr), /MCP stdio transport was removed/);
      assert.doesNotMatch(String(error.stderr), /Failed to start MCP server/);
    }
  });
});
