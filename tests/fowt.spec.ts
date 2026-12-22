import { hslShade } from "./fowt.ts";
import { describe, it, expect } from "vitest";

describe("fowt", () => {
  it("works", () => {
    expect(hslShade("hsl(0 0% 50%)")).not.toBe(undefined);
  });
});
