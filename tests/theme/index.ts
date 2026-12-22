import { FowtTheme } from "./fowt";

import { describe, expect, it } from "vitest";

describe("theme selection", () => {
  it("exposes FowtTheme", () => {
    expect(FowtTheme).toBeDefined();
  });
});
