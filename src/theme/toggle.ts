/** localStorage key the persisted theme is stored under (matches nav's STORAGE_KEY). */
const STORAGE_KEY = "theme";

/**
 * Apply a resolved theme to `html[data-theme]` and persist it to storage so it
 * survives reloads. Storage writes are best-effort (private mode / `file://`
 * may throw).
 * @param theme the theme to apply (`"light" | "dark"`).
 * @returns the applied theme.
 */
export function applyTheme(theme: "light" | "dark"): "light" | "dark" {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // storage may be unavailable; applying to the DOM is still effective.
  }
  return theme;
}

/**
 * Flip the current theme: read `html[data-theme]`, invert it, then apply +
 * persist. `dark` → `light`, anything else (including unset) → `dark`.
 * @returns the new theme.
 */
export function toggleTheme(): "light" | "dark" {
  const current = document.documentElement.getAttribute("data-theme");
  const next: "light" | "dark" = current === "dark" ? "light" : "dark";
  return applyTheme(next);
}
