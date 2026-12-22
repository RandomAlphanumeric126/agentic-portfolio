import { describe, it, expect } from "vitest";

describe("vitest runner", () => {
  it("asserts a boundary (>= 0 on the lower edge)", () => {
    expect(0).toBeGreaterThanOrEqual(0);
  });
  it("works", () => {
    expect(true).toBe(true);
  });
});
