import { getSelectedTheme } from "../../src/theme/selection";
import { describe, it, expect } from "vitest";

// node env has no `window`, so a matchMedia shim is registered so the real
// `getSelectedTheme()` reads system preference (`prefers-color-scheme`) from it.
// `matchMedia` is reconfigurable per-branch so both the dark and light resolution
// branches of the real function are exercised.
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

  it("detects the dark system scheme (prefers-color-scheme: dark)", () => {
    matchMediaMock({ dark: true });
    const dark = getSelectedTheme();
    expect(dark.name).toBe("dark");
    expect(dark.role).toBe("nav");
  });

  it("falls back to light when the system does not prefer dark", () => {
    matchMediaMock({ dark: false });
    const light = getSelectedTheme();
    expect(light.name).toBe("light");
    expect(light.role).toBe("nav");
  });
});

// Configurable matchMedia shim: sets `matches` per the `dark` flag so the real
// `getSelectedTheme()` exercises both the dark and light resolution branches.
function matchMediaMock({ dark }: { dark: boolean }): void {
  (globalThis as Record<string, unknown>).window = {
    matchMedia(q: string) {
      return { matches: dark, media: q };
    },
  };
}
