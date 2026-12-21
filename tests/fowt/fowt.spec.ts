import { describe, expect, it, vi } from "vitest";
import { resolveTheme } from "../../src/theme/fowt";

vi.stubGlobal("localStorage", { getItem: vi.fn(), setItem: vi.fn() });

describe("resolveTheme", () => {
  it("returns stored value", () => {
    expect(resolveTheme("dark", undefined, "light")).toBe("dark");
  });

  it("returns system when no storage", () => {
    expect(resolveTheme(undefined, "light", "dark")).toBe("light");
  });

  it("falls back to default when both storage and system are absent", () => {
    expect(resolveTheme(undefined, undefined, "light")).toBe("light");
  });
});
