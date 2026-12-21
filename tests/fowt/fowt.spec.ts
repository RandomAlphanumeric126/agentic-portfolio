import { describe, expect, test } from "vitest";
import { isFowtMode } from "../../src/theme/fowt.ts";

describe("fowt", () => {
  test("is false before applying the FOVT script", () => {
    expect(isFowtMode()).toBe(false);
  });
});
