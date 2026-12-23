import { describe, expect, it } from "vitest";
import type { Project, CardLink } from "../../src/types/project";
import {
  resolveCardLink,
  resolveCardHref,
} from "../../src/utils/link-resolution";

// Pure link resolution lives at the render boundary (R1, R4, R6). The contract is
// `liveUrl ?? repoUrl ?? none` for the CardLink union, plus the resolved href string
// the card actually renders. Both are tested across every combination of the two
// optional URL fields. Exact-value + boundary assertions; no approximations.
// `screenshots[0]` ordering is documented but independent of link resolution.

const base: Project = {
  id: "p",
  title: "P",
  screenshots: ["assets/screenshots/p.png"],
  description: "d",
  tech: ["TS"],
};

describe("resolveCardLink — liveUrl ?? repoUrl ?? none", () => {
  it('returns "live" when liveUrl is present (live takes precedence over repo)', () => {
    const project: Project = {
      ...base,
      liveUrl: "https://live.example.com",
      repoUrl: "https://github.com/x/y",
    };
    expect(resolveCardLink(project)).toBe("live");
  });

  it('returns "live" when liveUrl is present and repoUrl is absent', () => {
    const project: Project = { ...base, liveUrl: "https://live.example.com" };
    expect(resolveCardLink(project)).toBe("live");
  });

  it('returns "repo" when liveUrl is absent and repoUrl is present', () => {
    const project: Project = { ...base, repoUrl: "https://github.com/x/y" };
    expect(resolveCardLink(project)).toBe("repo");
  });

  it('returns "none" when neither liveUrl nor repoUrl is present', () => {
    const project: Project = { ...base };
    expect(resolveCardLink(project)).toBe("none");
  });

  it('returns "none" when both liveUrl and repoUrl are explicitly undefined (boundary)', () => {
    const project: Project = {
      ...base,
      liveUrl: undefined,
      repoUrl: undefined,
    };
    expect(resolveCardLink(project)).toBe("none");
  });

  it("yields a CardLink-typed union member in every case (no widening)", () => {
    const cases: Project[] = [
      { ...base, liveUrl: "https://live", repoUrl: "https://repo" },
      { ...base, liveUrl: "https://live" },
      { ...base, repoUrl: "https://repo" },
      { ...base },
    ];
    cases.forEach((project) => {
      const link: CardLink = resolveCardLink(project);
      expect(["live", "repo", "none"]).toContain(link);
    });
  });
});

describe("resolveCardHref — the rendered href string", () => {
  it("returns liveUrl when present", () => {
    const project: Project = {
      ...base,
      liveUrl: "https://live.example.com",
      repoUrl: "https://github.com/x/y",
    };
    expect(resolveCardHref(project)).toBe("https://live.example.com");
  });

  it("returns repoUrl when liveUrl is absent", () => {
    const project: Project = { ...base, repoUrl: "https://github.com/x/y" };
    expect(resolveCardHref(project)).toBe("https://github.com/x/y");
  });

  it("returns the empty string when neither link is present", () => {
    const project: Project = { ...base };
    expect(resolveCardHref(project)).toBe("");
  });

  it("guards undefined optional fields without throwing", () => {
    const project: Project = { ...base };
    expect(() => resolveCardHref(project)).not.toThrow();
    expect(resolveCardHref(project)).toBe("");
  });
});

describe("screenshots[0] ordering note", () => {
  it("is independent of link resolution — CardLink is derived from URLs, not screenshots", () => {
    // screenshots[0] governs the *image* shown on top of the card; link resolution
    // is driven solely by liveUrl ?? repoUrl ?? none. Assert they compose cleanly.
    const project: Project = {
      ...base,
      screenshots: [
        "assets/screenshots/first.png",
        "assets/screenshots/second.png",
      ],
      liveUrl: "https://live.example.com",
    };
    expect(resolveCardLink(project)).toBe("live");
    expect(resolveCardHref(project)).toBe("https://live.example.com");
  });
});
