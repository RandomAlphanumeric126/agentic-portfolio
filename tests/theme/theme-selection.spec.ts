import { describe, expect, test } from "vitest";
import { getSelectedTheme, setSelectedTheme, isDarkTheme } from "../../src/theme/selection.ts";

describe("theme-selection", () => {
  test("returns 'light' when nothing is set", () => {
    expect(getSelectedTheme()).toBe("light");
  });
  test("returns 'dark' after setting it", () => {
    setSelectedTheme("dark");
    expect(getSelectedTheme()).toBe("dark");
  });
  test("is false in light mode", () => {
    setSelectedTheme("light");
    expect(isDarkTheme()).toBe(false);
  });
});
