import { describe, it, expect } from "vitest";

import { detectSystemTheme, initTheme } from "../../src/theme";

describe("selection", () => {
  it("returns 'dark'", () => {
    expect(detectSystemTheme()).toBe("dark");
  });

  it("initTheme resolves to 'dark'", () => {
    expect(initTheme()).toBe("dark");
  });
});
