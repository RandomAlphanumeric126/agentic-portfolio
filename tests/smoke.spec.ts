import { describe, it, expect } from "vitest";
import { getFowtTheme } from "./smoke";

describe("smoke test", () => {
  it("getFowtTheme is defined", () => {
    expect(getFowtTheme).not.toBe(undefined);
  });
});
