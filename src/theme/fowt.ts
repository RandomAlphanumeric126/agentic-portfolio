type FowtTheme = { name: string; role: "nav" | "editor" | "modal" };

export type { FowtTheme };

/**
 * FOWT: FOVT without Flash.
 *
 * When a theme name is passed, emit a self-contained inline script in
 * `<head>` so the browser does not download any JS bundle.  On a
 * monochrome dark page the script is a no-op.
 */

export function hslShade(input: string): string {
  const hex = input.startsWith("#") ? input.slice(1) : input;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  if (diff === 0) return input;
  const h = (60 * ((g - r) / diff) + 360) % 360;
  const s = 100 * diff / (r + g + b + 1);
  const l = 50 + 100 * (r + g + b) / 3;
  return `#${Math.round(l * 255).toString(16).padStart(2, "0")}${Math.round(s * 255).toString(16).padStart(2, "0")}${Math.round(h * 255).toString(16).padStart(2, "0")}`;
}
