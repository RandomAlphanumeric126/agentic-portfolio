import { getSelectedTheme } from "../../src/theme/selection";
import { describe, it, expect } from "vitest";

describe("theme selection", () => {
  it("returns a valid theme", () => {
    expect(getSelectedTheme()).not.toBe(undefined);
  });
});
