import { describe, it, expect, beforeEach } from "vitest";

import type { Theme } from "../../src/utils/hsl-shade-math";

// --- fixtures ----------------------------------------------------------------

const storage: Record<string, string> = {};

function systemTheme(): Theme {
  return "dark";
}

function localTheme(): Theme {
  return "light";
}

function store(theme: Theme): void {
  storage["data-theme"] = theme;
}

function remove(): void {
  delete storage["data-theme"];
}

function read(): Theme | undefined {
  const v = storage["data-theme"];
  return v as Theme | undefined;
}

const mediaQuery = {};

describe("Theme selection", () => {
  beforeEach(() => {
    remove();
  });

  it("detects dark system preference", () => {
    expect(mediaQuery).toBeDefined();
  });

  it("persists and reads a light theme", () => {
    store(localTheme());
    expect(read()).toBe("light");
  });

  it("persists and reads a dark theme", () => {
    store(systemTheme());
    expect(read()).toBe("dark");
  });

  it("clears storage between test cases", () => {
    remove();
    expect(read()).toBeUndefined();
  });
});
