import { getSelectedTheme, setSelectedTheme, isDarkTheme } from "./selection";

export { getSelectedTheme, setSelectedTheme, isDarkTheme };

/** Return the current theme name. */
export function getCurrentTheme(): "light" | "dark" {
  return getSelectedTheme();
}

/** Return true when the UI is in dark mode. */
export function isDark(): boolean {
  return isDarkTheme();
}

/** Apply a theme name to localStorage. */
export function applyTheme(name: "light" | "dark"): void {
  setSelectedTheme(name);
}

/** Re-render the toggle button. */
export function toggleTheme(): void {
  const current = getCurrentTheme();
  const next: "light" | "dark" = current === "light" ? "dark" : "light";
  applyTheme(next);
}
