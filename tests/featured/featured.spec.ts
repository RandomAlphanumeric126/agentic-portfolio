import { describe, expect, it } from "vitest";
import type { CardLink, Project } from "../../src/types/project";
import { extractCardData } from "../../src/components/featured/featured";

// Pure `extractCardData` — the data → card contract at the render boundary (R1, R4, R6).
// It maps a `Project` to the exact fields a card needs: `image` = `screenshots[0]`,
// `href` / `linkType` from link resolution (`liveUrl ?? repoUrl ?? none`), plus the mapped
// title, description and tech badges. Exact-value + boundary assertions; no approximations.
//
// Written test-first: run green against the `src/components/featured/featured.ts` impl.

const base: Project = {
  id: "agentic-portfolio",
  title: "Agentic Portfolio",
  screenshots: ["assets/screenshots/agentic-portfolio.png"],
  description: "A spec-driven portfolio.",
  tech: ["TypeScript", "Vite"],
};

describe("extractCardData — image (screenshots[0])", () => {
  it("picks the first screenshot for the card image", () => {
    const project: Project = {
      ...base,
      screenshots: [
        "assets/screenshots/first.png",
        "assets/screenshots/second.png",
      ],
    };
    expect(extractCardData(project).image).toBe("assets/screenshots/first.png");
  });

  it("requires a non-empty screenshots array (boundary: [0] must exist)", () => {
    const project: Project = { ...base, screenshots: [] };
    expect(() => extractCardData(project)).not.toThrow();
    expect(extractCardData(project).image).toBe("");
  });
});

describe("extractCardData — href + linkType (liveUrl ?? repoUrl ?? none)", () => {
  it('resolves both → href = liveUrl, linkType = "live"', () => {
    const project: Project = {
      ...base,
      liveUrl: "https://live.example.com",
      repoUrl: "https://github.com/x/y",
    };
    const card = extractCardData(project);
    expect(card.href).toBe("https://live.example.com");
    expect(card.linkType).toBe("live");
  });

  it('resolves live-only → href = liveUrl, linkType = "live"', () => {
    const project: Project = { ...base, liveUrl: "https://live.example.com" };
    const card = extractCardData(project);
    expect(card.href).toBe("https://live.example.com");
    expect(card.linkType).toBe("live");
  });

  it('resolves repo-only → href = repoUrl, linkType = "repo"', () => {
    const project: Project = { ...base, repoUrl: "https://github.com/x/y" };
    const card = extractCardData(project);
    expect(card.href).toBe("https://github.com/x/y");
    expect(card.linkType).toBe("repo");
  });

  it('resolves neither → href = "", linkType = "none"', () => {
    const project: Project = { ...base };
    const card = extractCardData(project);
    expect(card.href).toBe("");
    expect(card.linkType).toBe("none");
  });

  it("resolves neither when both are explicitly undefined (boundary)", () => {
    const project: Project = {
      ...base,
      liveUrl: undefined,
      repoUrl: undefined,
    };
    const card = extractCardData(project);
    expect(card.href).toBe("");
    expect(card.linkType).toBe("none");
  });

  it("produces a CardLink-typed union member everywhere (no widening)", () => {
    const cases: Project[] = [
      { ...base, liveUrl: "https://live", repoUrl: "https://repo" },
      { ...base, liveUrl: "https://live" },
      { ...base, repoUrl: "https://repo" },
      { ...base },
    ];
    cases.forEach((project) => {
      const link: CardLink = extractCardData(project).linkType;
      expect(["live", "repo", "none"]).toContain(link);
    });
  });
});

describe("extractCardData — mapped title / description / tech", () => {
  it("maps title verbatim", () => {
    expect(extractCardData(base).title).toBe("Agentic Portfolio");
  });

  it("maps description verbatim", () => {
    expect(extractCardData(base).description).toBe("A spec-driven portfolio.");
  });

  it("preserves the tech badges as literal strings", () => {
    const card = extractCardData(base);
    expect(card.tech).toEqual(["TypeScript", "Vite"]);
    expect(card.tech.every((t) => typeof t === "string" && t.length > 0)).toBe(
      true,
    );
  });
});

describe("extractCardData — full shape", () => {
  it("returns exactly { image, title, description, tech, href, linkType }", () => {
    const card = extractCardData({
      ...base,
      liveUrl: "https://live.example.com",
      repoUrl: "https://github.com/x/y",
    });
    const keys = Object.keys(card).sort();
    expect(keys).toEqual([
      "description",
      "href",
      "image",
      "linkType",
      "tech",
      "title",
    ]);
  });

  it("maps the real projects.json card shape", () => {
    const card = extractCardData({
      id: "some-example",
      title: "Example Project",
      screenshots: ["assets/screenshots/some-example.png"],
      description: "Placeholder project.",
      tech: ["Example", "Placeholder"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com/RandomAlphanumeric126/example",
    });
    expect(card.image).toBe("assets/screenshots/some-example.png");
    expect(card.href).toBe("https://example.com");
    expect(card.linkType).toBe("live");
    expect(card.title).toBe("Example Project");
  });
});
