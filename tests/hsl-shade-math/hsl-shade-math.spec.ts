import { describe, expect, it } from "vitest";
import {
  hslShade,
  resolveShade,
  shiftLightness,
} from "../../src/utils/hsl-shade-math";
import type { Hsl } from "../../src/utils/hsl-shade-math";

describe("HSL Shade Math", () => {
  describe("shiftLightness", () => {
    it("adds a delta to lightness", () => {
      expect(shiftLightness(0, 0, 50, 10)).toBe(60);
    });
    it("applies the border +11 delta on dark", () => {
      expect(shiftLightness(240, 15, 8, 11)).toBe(19);
    });
    it("clamps to 0..100", () => {
      expect(shiftLightness(0, 0, 95, 20)).toBe(100);
      expect(shiftLightness(0, 0, 5, -10)).toBe(0);
    });
  });

  describe("resolveShade", () => {
    it("applies surface +3 on dark", () => {
      const shade: Hsl = resolveShade("dark", "surface", {
        hue: 240,
        saturation: 15,
        lightness: 8,
      });
      expect(shade).toEqual({ hue: 240, saturation: 15, lightness: 11 });
    });
    it("applies border +11 on dark", () => {
      const shade: Hsl = resolveShade("dark", "border", {
        hue: 240,
        saturation: 15,
        lightness: 8,
      });
      expect(shade).toEqual({ hue: 240, saturation: 15, lightness: 19 });
    });
    it("applies surface +2 on light", () => {
      const shade: Hsl = resolveShade("light", "surface", {
        hue: 60,
        saturation: 9,
        lightness: 98,
      });
      expect(shade).toEqual({ hue: 60, saturation: 9, lightness: 100 });
    });
    it("applies border -14 on light", () => {
      const shade: Hsl = resolveShade("light", "border", {
        hue: 60,
        saturation: 9,
        lightness: 98,
      });
      expect(shade).toEqual({ hue: 60, saturation: 9, lightness: 84 });
    });
  });

  describe("hslShade", () => {
    it("parses a full hsl() string (identity on components)", () => {
      const result: Hsl = hslShade("hsl(0, 100%, 50%)");
      expect(result).toEqual({ hue: 0, saturation: 100, lightness: 50 });
    });
    it("parses a bare h, s%, l% list", () => {
      const result: Hsl = hslShade("0,100%,50%");
      expect(result).toEqual({ hue: 0, saturation: 100, lightness: 50 });
    });
  });
});
