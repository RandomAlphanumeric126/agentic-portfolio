import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyTheme, toggleTheme } from "../../src/theme/toggle";

// node env has no DOM, so a minimal documentElement + localStorage shim is set
// up before each test so the real `toggleTheme` / `applyTheme` exercise their
// DOM code paths. Kept tiny: only setAttribute / getAttribute.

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
}

beforeEach(() => {
  for (const k of Object.keys(attrs)) delete attrs[k];
  globalShims();
});

afterEach(() => {
  for (const k of Object.keys(attrs)) delete attrs[k];
});

describe("theme toggle", () => {
  it("applies the initial theme to html[data-theme]", () => {
    applyTheme("dark");
    expect(attrs["data-theme"]).toBe("dark");
    applyTheme("light");
    expect(attrs["data-theme"]).toBe("light");
  });

  it("persists the applied theme to localStorage", () => {
    applyTheme("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("toggles from dark back to light", () => {
    applyTheme("dark");
    expect(attrs["data-theme"]).toBe("dark");
    toggleTheme();
    expect(attrs["data-theme"]).toBe("light");
  });

  it("toggles from light to dark", () => {
    applyTheme("light");
    expect(attrs["data-theme"]).toBe("light");
    toggleTheme();
    expect(attrs["data-theme"]).toBe("dark");
  });

  it("defaults to dark when nothing was set", () => {
    expect(documentElement.getAttribute("data-theme")).toBeNull();
    toggleTheme();
    expect(attrs["data-theme"]).toBe("dark");
  });
});
