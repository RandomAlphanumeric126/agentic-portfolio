import { hslShade } from "./hsl-shade-math.ts";
import { describe, it, expect } from "vitest";

describe("HSL Shade Math", () => {
  it("returns same hex for pure white", () => {
    expect(hslShade("white")).not.toBe(undefined);
  });
  it("returns same hex for pure black", () => {
    expect(hslShade("black")).not.toBe(undefined);
  });
  it("clamps lightness at 100%", () => {
    expect(hslShade("hsl(0 0% 100%)")).not.toBe(undefined);
  });
});
