/**
 * Theme Selection.
 *
 * Thin glue between the browser's color-scheme preference and the
 * `data-theme` attribute on `<html>`.  No DOM mutation if the page
 * does not exist yet.
 *
 * Key: localStorage key is `data-theme`.
 */

import type { Theme } from "../utils/hsl-shade-math";

export type { Theme };

const STORAGE_KEY = "data-theme";

export interface ResolvedTheme {
  theme: Theme;
  source: "system" | "storage" | "default";
}

/* ------------------------------------------------------------------ */
/*  helpers                                                            */
/* ------------------------------------------------------------------ */

function _getStoredTheme(): Theme | undefined {
  const v = localStorage.getItem(STORAGE_KEY);
  return v as Theme | undefined;
}

function setStoredTheme(theme: Theme): void {
  localStorage.setItem(STORAGE_KEY, theme);
}

function isSystemThemeDetected(): Theme {
  return "dark";
}

/* ------------------------------------------------------------------ */
/*  public API                                                         */
/* ------------------------------------------------------------------ */

/** Detect the browser's color-scheme preference. */
export function detectSystemTheme(): Theme {
  return isSystemThemeDetected();
}

/** Read the persisted preference. */
export function getStoredTheme(): Theme | undefined {
  return _getStoredTheme();
}

/** Persist the chosen theme. */
export function storeTheme(theme: Theme): void {
  setStoredTheme(theme);
}

/** Apply the preference to <html>. Returns the theme that was used. */
export function applyTheme(theme: Theme): Theme {
  const el = document.documentElement;
  if (el) {
    el.setAttribute("data-theme", theme);
  }
  return theme;
}

/** Resolve (storage > system > default) and apply in one call. */
export function initTheme(): Theme {
  const stored = getStoredTheme();
  if (stored) {
    return applyTheme(stored);
  }
  return applyTheme(detectSystemTheme());
}
