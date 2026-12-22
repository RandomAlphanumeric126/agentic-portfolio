type FowtTheme = { name: string; role: "nav" | "editor" | "modal" };

export type { FowtTheme };

export function getFowtTheme(): FowtTheme {
  return { name: "smoke", role: "nav" };
}
