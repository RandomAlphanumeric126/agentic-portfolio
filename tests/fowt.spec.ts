import { describe, it, expect } from "vitest";
import { getFowtTheme } from "./fowt";

describe("FowtTheme export", () => {
  it("getFowtTheme is a function", () => {
    expect(typeof getFowtTheme).toBe("function");
  });
});
