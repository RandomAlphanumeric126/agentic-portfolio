import { describe, expect, it } from "vitest";
import { getFowtTheme } from "../src/theme/fowt";

describe("FowtTheme export", () => {
  it("getFowtTheme is a function", () => {
    expect(typeof getFowtTheme).toBe("function");
  });
});
