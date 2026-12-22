/**
 * HSL Shade Math Suite.
 *
 * Pure, single-responsibility helpers for the color domain: the surface/border
 * lightness deltas that keep light + dark themes sharing one math, the
 * focus-ring `color-mix()` accent scaling, and the HSL token → resolved CSS
 * color string conversion. No DOM, no content models — independent of the
 * render layer (see `context/ui-context.md`).
 *
 * The light-surface delta is `+2` (reconciled at drill time); the dark deltas
 * are `+3` (surface) and `+11` (border); the light border delta is `−14`.
 */

/** A resolved HSL color: hue, saturation %, lightness %, and alpha. */
export interface Hsl {
  h: number;
  s: number;
  l: number;
  a: number;
}

/** Lightness is bounded to the HSL lightness range. */
export const MIN_LIGHTNESS = 0;
export const MAX_LIGHTNESS = 100;

export type Theme = "dark" | "light";
export type Role = "surface" | "border";

/** Fixed lightness deltas per theme + role. Dark surfaces/borders are lighter
 * than base; light surfaces are slightly lighter, light borders darker. */
export const DARK_SURFACE_DELTA = 3;
export const DARK_BORDER_DELTA = 11;
export const LIGHT_SURFACE_DELTA = 2;
export const LIGHT_BORDER_DELTA = -14;

const DELTA: Record<Theme, Record<Role, number>> = {
  dark: { surface: DARK_SURFACE_DELTA, border: DARK_BORDER_DELTA },
  light: { surface: LIGHT_SURFACE_DELTA, border: LIGHT_BORDER_DELTA },
};

/**
 * Shift a lightness value by a delta, clamping the result into the
 * `[MIN_LIGHTNESS, MAX_LIGHTNESS]` range so both themes share one math and
 * never escape the valid lightness band.
 */
export function shiftLightness(_h: number, _s: number, l: number, delta: number): number {
  const clamped = Math.min(MAX_LIGHTNESS, Math.max(MIN_LIGHTNESS, l + delta));
  return clamped;
}

/**
 * Resolve a shade: apply the theme + role delta to a base HSL color and clamp
 * the resulting lightness. The light-surface delta is reconciled at drill time
 * (`LIGHT_SURFACE_DELTA`), so light surfaces sit one step above base.
 */
export function resolveShade(theme: Theme, role: Role, base: Hsl): Hsl {
  const delta = DELTA[theme][role];
  return {
    h: base.h,
    s: base.s,
    l: shiftLightness(base.h, base.s, base.l, delta),
    a: base.a,
  };
}

/**
 * Convert an HSL color to a resolved CSS color string using the modern
 * `hsl(h s% l% / a)` syntax (alpha always emitted).
 */
export function toHslString(color: Hsl): string {
  return `hsl(${color.h} ${color.s}% ${color.l}% / ${color.a})`;
}

/**
 * Scale an accent HSL color into a `color-mix()` expression for the focus ring.
 * `ratio` is the percentage of the accent mixed with `transparent`.
 */
export function focusRing(accent: Hsl, ratio: number): string {
  return `color-mix(in srgb, ${toHslString(accent)}, ${ratio}%, transparent)`;
}

/**
 * Convert an input color string to an HSL object so it can be resolved to
 * a CSS token. Keeps the surface/border delta logic shared by the theme
 * layer; the caller still owns the resolution.
 */
export function hslShade(input: string): Hsl {
  const hex = input.startsWith("#") ? input.slice(1) : input;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  if (diff === 0) return { h: 0, s: 0, l: 50, a: 1 };
  const h = (60 * ((g - r) / diff) + 360) % 360;
  const s = 100 * diff / (r + g + b + 1);
  const l = 50 + 100 * (r + g + b) / 3;
  return { h, s, l: Math.min(100, Math.max(0, l)), a: 1 };
}
