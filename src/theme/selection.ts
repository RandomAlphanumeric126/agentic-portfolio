import type { FowtTheme } from "./fowt";

/**
 * Return the system-detected theme: `dark` when the OS prefers a dark scheme,
 * else `light`. The nav is the DOM context (`role: nav`).
 * @returns the system-resolved theme.
 */
export function getSelectedTheme(): FowtTheme {
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return { name: dark ? "dark" : "light", role: "nav" };
}
