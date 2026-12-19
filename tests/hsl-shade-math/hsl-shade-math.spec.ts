import { describe, it, expect } from "vitest";

import {
  MIN_LIGHTNESS,
  MAX_LIGHTNESS,
  DARK_SURFACE_DELTA,
  DARK_BORDER_DELTA,
  LIGHT_SURFACE_DELTA,
  LIGHT_BORDER_DELTA,
  shiftLightness,
  resolveShade,
  toHslString,
  focusRing,
} from "../../src/utils/hsl-shade-math";

/**
 * HSL Shade Math Suite.
 *
 * Pure logic, executed in the `node` environment (no DOM). Asserts use
 * exact values + boundaries so the green gate is reproducible.
 *
 * Governs:
 *  - surface/border lightness deltas (dark +3/+11; light +2/−14)
 *  - focus-ring `color-mix()` accent scaling
 *  - HSL conversions (HSL token → resolved CSS color string)
 */

// --- delta constants -------------------------------------------------------

describe("delta constants", () => {
  it("dark: surface +3, border +11", () => {
    expect(DARK_SURFACE_DELTA).toBe(3);
    expect(DARK_BORDER_DELTA).toBe(11);
  });

  it("light: surface +2, border −14", () => {
    expect(LIGHT_SURFACE_DELTA).toBe(2);
    expect(LIGHT_BORDER_DELTA).toBe(-14);
  });

  it("clamping bounds are 0 and 100", () => {
    expect(MIN_LIGHTNESS).toBe(0);
    expect(MAX_LIGHTNESS).toBe(100);
  });
});

// --- shiftLightness --------------------------------------------------------

describe("shiftLightness", () => {
  it("applies the dark surface delta (+3) to HSL(240, 15%, 8%) → 11", () => {
    expect(shiftLightness(240, 15, 8, 3)).toBe(11);
  });

  it("applies the dark border delta (+11) to HSL(240, 15%, 8%) → 19", () => {
    expect(shiftLightness(240, 15, 8, 11)).toBe(19);
  });

  it("applies the light surface delta (+2) to HSL(60, 9%, 98%) → 100", () => {
    expect(shiftLightness(60, 9, 98, 2)).toBe(100);
  });

  it("applies the light border delta (−14) to HSL(60, 9%, 98%) → 84", () => {
    expect(shiftLightness(60, 9, 98, -14)).toBe(84);
  });

  it("clamps a positive overflow to 100", () => {
    expect(shiftLightness(60, 9, 95, 10)).toBe(100);
  });

  it("clamps a negative overflow to 0", () => {
    expect(shiftLightness(60, 9, 5, -10)).toBe(0);
  });
});

// --- resolveShade -----------------------------------------------------------

describe("resolveShade", () => {
  const darkBase = { h: 240, s: 15, l: 8, a: 1 };
  const lightBase = { h: 60, s: 9, l: 98, a: 1 };

  it("dark surface: HSL(240, 15%, 8%) → HSL(240, 15%, 11%)", () => {
    expect(resolveShade("dark", "surface", darkBase)).toEqual({
      h: 240,
      s: 15,
      l: 11,
      a: 1,
    });
  });

  it("dark border: HSL(240, 15%, 8%) → HSL(240, 15%, 19%)", () => {
    expect(resolveShade("dark", "border", darkBase)).toEqual({
      h: 240,
      s: 15,
      l: 19,
      a: 1,
    });
  });

  it("light surface (reconciled +2): HSL(60, 9%, 98%) → HSL(60, 9%, 100%)", () => {
    expect(resolveShade("light", "surface", lightBase)).toEqual({
      h: 60,
      s: 9,
      l: 100,
      a: 1,
    });
  });

  it("light border (reconciled −14): HSL(60, 9%, 98%) → HSL(60, 9%, 84%)", () => {
    expect(resolveShade("light", "border", lightBase)).toEqual({
      h: 60,
      s: 9,
      l: 84,
      a: 1,
    });
  });

  it("clamps light border when the base is already at the low edge", () => {
    expect(
      resolveShade("light", "border", { h: 60, s: 9, l: 5, a: 1 }),
    ).toEqual({
      h: 60,
      s: 9,
      l: 0,
      a: 1,
    });
  });
});

// --- toHslString -------------------------------------------------------------

describe("toHslString", () => {
  it("formats a solid color with the modern hsl() syntax", () => {
    expect(toHslString({ h: 240, s: 15, l: 11, a: 1 })).toBe(
      "hsl(240 15% 11% / 1)",
    );
  });

  it("omits nothing at alpha 0", () => {
    expect(toHslString({ h: 0, s: 0, l: 50, a: 0 })).toBe("hsl(0 0% 50% / 0)");
  });

  it("formats a fractional alpha exactly", () => {
    expect(toHslString({ h: 120, s: 100, l: 50, a: 0.5 })).toBe(
      "hsl(120 100% 50% / 0.5)",
    );
  });

  it("drives the dark surface token to a resolved string", () => {
    expect(toHslString({ h: 240, s: 15, l: 11, a: 1 })).toBe(
      "hsl(240 15% 11% / 1)",
    );
  });
});

// --- focusRing ---------------------------------------------------------------

describe("focusRing", () => {
  it("scales the dark accent HSL(49, 95%, 47%) at 40% → color-mix() expression", () => {
    expect(focusRing({ h: 49, s: 95, l: 47, a: 1 }, 40)).toBe(
      "color-mix(in srgb, hsl(49 95% 47% / 1), 40%, transparent)",
    );
  });

  it("scales the light accent HSL(221, 83%, 53%) at 40% → color-mix() expression", () => {
    expect(focusRing({ h: 221, s: 83, l: 53, a: 1 }, 40)).toBe(
      "color-mix(in srgb, hsl(221 83% 53% / 1), 40%, transparent)",
    );
  });

  it("honors an explicit ratio", () => {
    expect(focusRing({ h: 240, s: 15, l: 8, a: 1 }, 25)).toBe(
      "color-mix(in srgb, hsl(240 15% 8% / 1), 25%, transparent)",
    );
  });
});
