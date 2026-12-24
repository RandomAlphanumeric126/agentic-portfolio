import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { bindInitialTheme, getFowtTheme } from "../../src/theme/fowt";

// node env has no DOM, so a minimal documentElement + localStorage + window shim
// is set up before each test so the real `getFowtTheme` / `bindInitialTheme`
// exercise their storage + matchMedia code paths. Kept tiny.

const attrs: Record<string, string> = {};

let documentElement: {
  setAttribute: (n: string, v: string) => void;
  getAttribute: (n: string) => string | null;
};

function globalShims(): void {
  documentElement = {
    setAttribute(name: string, value: string) {
      attrs[name] = value;
    },
    getAttribute(name: string) {
      return name in attrs ? attrs[name] : null;
    },
  };
  const store: Record<string, string> = {};
  (globalThis as Record<string, unknown>).document = {
    documentElement,
  };
  (globalThis as Record<string, unknown>).localStorage = {
    getItem(key: string) {
      return key in store ? store[key] : null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
  };
  (globalThis as Record<string, unknown>).window = {
    matchMedia(q: string) {
      return { matches: false, media: q };
    },
  };
}

beforeEach(() => {
  for (const k of Object.keys(attrs)) delete attrs[k];
  globalShims();
});

afterEach(() => {
  for (const k of Object.keys(attrs)) delete attrs[k];
});

describe("FowtTheme getFowtTheme", () => {
  it("defaults to light when no storage/theme set", () => {
    expect(getFowtTheme().name).toBe("light");
  });

  it("returns dark when storage is dark", () => {
    localStorage.setItem("theme", "dark");
    expect(getFowtTheme().name).toBe("dark");
  });

  it("respects a valid light storage value", () => {
    localStorage.setItem("theme", "light");
    expect(getFowtTheme().name).toBe("light");
  });
});

describe("FowtTheme bindInitialTheme", () => {
  it("sets data-theme to the resolved theme", () => {
    bindInitialTheme();
    expect(documentElement.getAttribute("data-theme")).toBe("light");
  });
});
