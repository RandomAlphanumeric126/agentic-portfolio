/**
 * FOWT (Flash Of Unstyled Theme) theme entry.
 *
 * Resolves the active light/dark theme from persisted storage with a system
 * `prefers-color-scheme` fallback. This is the bootstrap entry point consulted
 * by the no-flash inline script in `index.html` and the module-level
 * `bindInitialTheme()` helper.
 */

/** The resolved theme: a light or dark scheme in a given DOM context. */
export type FowtTheme = {
  /** Resolved scheme. */
  name: "light" | "dark";
  /** The DOM context this theme is bound to. */
  role: "nav" | "editor" | "modal";
};

/** localStorage key the persisted theme is stored under (matches nav's STORAGE_KEY). */
const STORAGE_KEY = "theme";

/**
 * Resolve the active theme name from persisted storage, falling back to the
 * system light/dark preference. `localStorage["theme"]` wins when it holds a
 * valid value (`"light" | "dark"`); otherwise the `prefers-color-scheme` media
 * query is consulted.
 * @returns the resolved scheme.
 */
function resolveThemeName(): "light" | "dark" {
  const stored =
    typeof localStorage !== "undefined"
      ? localStorage.getItem(STORAGE_KEY)
      : null;
  if (stored === "light" || stored === "dark") return stored;
  const prefersDark =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false;
  return prefersDark ? "dark" : "light";
}

/**
 * Resolve the active FOWT theme from persisted storage + system fallback.
 * @returns the resolved theme in the `nav` DOM context.
 */
export function getFowtTheme(): FowtTheme {
  return { name: resolveThemeName(), role: "nav" };
}

/**
 * No-flash bootstrap: resolve the active theme and apply it to
 * `html[data-theme]` synchronously on load so the light/dark scheme is set
 * before first paint.
 */
export function bindInitialTheme(): void {
  const theme = getFowtTheme();
  document.documentElement.setAttribute("data-theme", theme.name);
}
