/**
 * FOWT: Phase 3 — apply the resolved theme before the first paint.
 * Pure: no side effects, no DOM, no external dependencies.
 * Import into tests as: import { resolveTheme } from "./fowt";
 */

type Theme = "dark" | "light";

export function resolveTheme(
  stored?: Theme,
  system?: Theme,
  defaultTheme: Theme = "dark",
): Theme {
  return stored ?? system ?? defaultTheme,
}
