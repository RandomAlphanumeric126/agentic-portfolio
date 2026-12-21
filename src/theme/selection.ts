export type Selection = "light" | "dark";

export function getSelectedTheme(): Selection {
  const raw = localStorage.getItem("data-theme");
  if (!raw) return "light";
  return raw as Selection;
}

export function setSelectedTheme(theme: Selection): void {
  localStorage.setItem("data-theme", theme);
}

export function isDarkTheme(): boolean {
  return getSelectedTheme() === "dark";
}

export function getCurrentTheme(): Selection {
  return getSelectedTheme();
}

export function applyTheme(theme: Selection): void {
  setSelectedTheme(theme);
}
