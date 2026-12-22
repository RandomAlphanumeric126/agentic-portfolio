import { describe, expect, it } from "vitest";
import { hslShade } from "./hsl-shade-math";

describe("HSL Shade Math", () => {
  it("rounds 60 steps", () => {
    const result = hslShade("0,100%,50%");
    expect(result).toBe("0,100%,50%");
  });
});
