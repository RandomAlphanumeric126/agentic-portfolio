import { describe, expect, test } from "vitest";
import type { Selection } from "../../src/theme/selection.ts";

describe("selection", () => {
  test("is type Selection", () => {
    expect(Selection).toEqual("light" as Selection);
  });
});
