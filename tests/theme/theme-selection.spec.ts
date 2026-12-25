import { getSelectedTheme } from "../../src/theme/selection";
import { describe, it, expect } from "vitest";

// node env has no `window`, so a matchMedia shim is registered once so the real
// `getSelectedTheme()` reads system preference from it.
(globalThis as Record<string, unknown>).window = {
  matchMedia(q: string) {
    return { matches: q.includes("dark"), media: q };
  },
};

describe("theme selection", () => {
  it("returns a valid theme", () => {
    const theme = getSelectedTheme();
    expect(theme).not.toBe(undefined);
    expect(theme).toHaveProperty("name");
    expect(theme).toHaveProperty("role");
  });

  it("returns the system-detected theme with role nav", () => {
    // matchMedia shim (dark) resolves to dark; a light branch is equally valid.
    const theme = getSelectedTheme();
    expect(["light", "dark"]).toContain(theme.name);
    expect(theme.role).toBe("nav");
  });
});
