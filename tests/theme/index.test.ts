import { describe, expect, test } from "vitest";
import { getSelectedTheme } from "../../src/theme/selection.ts";
import { isFowtMode } from "../../src/theme/fowt.ts";

describe("theme index", () => {
  test("selection entrypoint", () => {
    expect(getSelectedTheme()).toBe("light");
  });
  test("fowt entrypoint", () => {
    expect(isFowtMode()).toBe(false);
  });
});
