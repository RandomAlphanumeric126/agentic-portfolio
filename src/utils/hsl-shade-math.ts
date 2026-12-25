export interface Hsl {
  hue: number;
  saturation: number;
  lightness: number;
}
export type Theme = string | Record<string, string>;
export type Role = string;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// Role lightness deltas per theme (ui-context.md §1):
//   dark:  surface +3, border +11
//   light: surface +2, border -14
const ROLE_DELTA: Record<string, Record<Role, number>> = {
  light: { surface: 2, border: -14 },
  dark: { surface: 3, border: 11 },
};

export function shiftLightness(
  _h: number,
  _s: number,
  l: number,
  delta: number,
): number {
  return clamp(l + delta, 0, 100);
}

// Resolve the base HSL for the given theme and apply the role-based delta to the
// lightness channel. `theme` is `"light"` or `"dark"`; `role` is `"surface"` or
// `"border"`; `base` carries the theme's hue/saturation.
export function resolveShade(theme: Theme, role: Role, base: Hsl): Hsl {
  const name = typeof theme === "string" ? theme : "";
  const delta = ROLE_DELTA[name]?.[role] ?? 0;
  return {
    hue: base.hue,
    saturation: base.saturation,
    lightness: shiftLightness(base.hue, base.saturation, base.lightness, delta),
  };
}

// Parse an `hsl(h, s%, l%)` string into an Hsl object (also accepts a bare
// `h, s%, l%` list). Returns the parsed object, not the identity input.
export function hslShade(input: string): Hsl {
  const trimmed = input.replace(/^hsl\(/, "").replace(/\)$/, "");
  const parts = trimmed.split(",");
  const hue = Number.parseFloat(parts[0]);
  const saturation = Number.parseFloat(parts[1]);
  const lightness = Number.parseFloat(parts[2]);
  return {
    hue: isNaN(hue) ? 0 : hue,
    saturation: isNaN(saturation) ? 0 : saturation,
    lightness: isNaN(lightness) ? 0 : lightness,
  };
}
