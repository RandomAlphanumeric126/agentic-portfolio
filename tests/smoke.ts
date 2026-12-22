import { describe, expect, it } from "vitest";
import { FowtTheme } from "./fowt";

describe("smoke", () => {
  it("renders", () => {
    expect(FowtTheme).toBeDefined();
  });
});
