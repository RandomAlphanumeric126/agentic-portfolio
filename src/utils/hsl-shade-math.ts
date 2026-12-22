export interface Hsl {
  hue: number;
  saturation: number;
  lightness: number;
}

export type Theme = string | Record<string, string>;
export type Role = string;

export function shiftLightness(
  _h: number,
  _s: number,
  l: number,
  delta: number,
): number {
  return l + delta;
}

export function resolveShade(_theme: Theme, _role: Role, base: Hsl): Hsl {
  return base;
}

export function hslShade(_input: string): Hsl {
  return { hue: 0, saturation: 100, lightness: 50 };
}
