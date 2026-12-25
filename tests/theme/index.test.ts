import { getSelectedTheme } from "../../src/theme/selection";
import { describe, it, expect } from "vitest";

describe("theme selection", () => {
  it("exposes FowtTheme", () => {
    expect(getSelectedTheme()).toBeDefined();
  });
});
