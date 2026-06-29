import test from "node:test";
import assert from "node:assert/strict";

const sidebarVisibility = await import("../../src/shared/constants/sidebarVisibility.ts");

function visibleSidebarItemIds() {
  return sidebarVisibility.SIDEBAR_SECTIONS.flatMap((section) =>
    sidebarVisibility.getSectionItems(section).map((item) => item.id)
  );
}

test("slim sidebar no longer exposes the tools group", () => {
  const omniProxySection = sidebarVisibility.SIDEBAR_SECTIONS.find(
    (section) => section.id === "omni-proxy"
  );
  assert.ok(omniProxySection, "expected omni-proxy section to exist");
  assert.equal(
    omniProxySection.children.some(
      (child) => "type" in child && child.type === "group" && child.id === "tools"
    ),
    false
  );
});

test("slim sidebar hides CLI and agent bridge tool entries", () => {
  const ids = new Set(visibleSidebarItemIds());
  for (const id of [
    "cli-code",
    "cli-agents",
    "acp-agents",
    "cloud-agents",
    "agent-bridge",
    "traffic-inspector",
  ]) {
    assert.equal(ids.has(id), false, `${id} must not be visible in slim nav`);
  }
});
