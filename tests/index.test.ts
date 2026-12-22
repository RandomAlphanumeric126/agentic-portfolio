import { getSelectedTheme } from "./selection/index.ts";
import { describe, it, expect } from "vitest";

describe("theme selection", () => {
  it("getSelectedTheme returns a valid theme", () => {
    expect(getSelectedTheme()).not.toBe(undefined);
  });
});
