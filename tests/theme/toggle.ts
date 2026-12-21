import { describe, expect, test } from "vitest";
import { getSelectedTheme, setSelectedTheme } from "../../src/theme/selection.ts";

describe("selection", () => {
  test("returns 'light' when nothing is set", () => {
    expect(getSelectedTheme()).toBe("light");
  });
  test("setSelectedTheme stores the name", () => {
    setSelectedTheme("dark");
    expect(getSelectedTheme()).toBe("dark");
  });
});
