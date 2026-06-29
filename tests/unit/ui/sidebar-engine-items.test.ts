import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { SIDEBAR_SECTIONS, getSectionItems } from "../../../src/shared/constants/sidebarVisibility";

const ENGINE_IDS = [
  "context-headroom",
  "context-session-dedup",
  "context-ccr",
  "context-llmlingua",
] as const;

describe("slim sidebar compression engine entries", () => {
  const visibleIds = new Set(
    SIDEBAR_SECTIONS.flatMap((section) => getSectionItems(section).map((item) => item.id))
  );

  for (const id of ENGINE_IDS) {
    it(`does not expose "${id}"`, () => {
      assert.equal(visibleIds.has(id), false, `${id} must not be visible in slim nav`);
    });
  }
});
