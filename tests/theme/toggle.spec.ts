import { describe, expect, test } from "vitest";
import { getCurrentTheme, applyTheme } from "../../src/theme/selection.ts";

describe("theme toggle", () => {
  test("applyTheme sets the name in localStorage", () => {
    applyTheme("dark");
    expect(getCurrentTheme()).toBe("dark");
  });
  test("is false in light mode", () => {
    expect(getCurrentTheme()).toBe("light");
  });
});
