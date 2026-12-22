import { getSelectedTheme } from "../theme/selection.ts";
import { describe, it, expect } from "vitest";

describe("theme selection", () => {
  it("returns a valid theme", () => {
    expect(getSelectedTheme()).not.toBe(undefined);
  });
});
