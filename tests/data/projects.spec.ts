import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Project } from "../../src/types/project";

// Load the JSON data source at runtime (ESM has no `require` by default).
// `tsc --noEmit` typechecks only `src/`, so this runner stays out of its gate;
// the runtime assertions here are the guard for R1 / R4 / R6.
const require = createRequire(import.meta.url);
const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const data = require(path.join(root, "src/data/projects.json"));

// Shape the raw JSON into a Project[] and validate each item against the contract.
function assertProjectsAreValid(projects: unknown[]): Project[] {
  const seen = new Set<string>();

  for (const raw of projects) {
    const item = raw as Record<string, unknown>;

    // Required scalar fields are present and of the right type (R1).
    expect(item.id, "id must be a string").toBeTypeOf("string");
    expect(item.title, "title must be a string").toBeTypeOf("string");
    expect(item.description, "description must be a string").toBeTypeOf(
      "string",
    );
    expect(
      Array.isArray(item.screenshots),
      "screenshots must be an array",
    ).toBe(true);
    expect(Array.isArray(item.tech), "tech must be an array").toBe(true);

    // Optional fields, when present, must be strings (R1).
    if (item.liveUrl !== undefined) {
      expect(item.liveUrl, "liveUrl must be a string").toBeTypeOf("string");
    }
    if (item.repoUrl !== undefined) {
      expect(item.repoUrl, "repoUrl must be a string").toBeTypeOf("string");
    }

    // screenshots[0] is rendered on top of the card, so it must exist (card contract).
    const screenshots = item.screenshots as unknown[];
    expect(
      screenshots,
      "screenshots[0] must be defined; the first card image is required",
    ).not.toHaveLength(0);
    expect(screenshots[0], "screenshots[0] must be a string").toBeTypeOf(
      "string",
    );

    // id is the asset path stem: screenshots resolve relative to assets/screenshots/.
    const id = item.id as string;
    expect(
      screenshots.every(
        (s) => typeof s === "string" && s.startsWith("assets/screenshots/"),
      ),
      "each screenshot is a relative path under assets/screenshots/",
    ).toBe(true);

    // tech entries stay literal strings.
    expect(
      (item.tech as unknown[]).every(
        (t) => typeof t === "string" && t.length > 0,
      ),
      "tech entries are non-empty literal strings",
    ).toBe(true);

    // No duplicate id / duplicate data store (R4, single source of truth).
    expect(seen.has(id), `id "${id}" is duplicated across projects`).toBe(
      false,
    );
    seen.add(id);
  }

  return projects as Project[];
}

const projects = (data as { projects: unknown[] }).projects;
const valid = assertProjectsAreValid(projects);

describe("projects.json — Project contract", () => {
  it("is an array of well-formed Project records", () => {
    expect(Array.isArray(valid)).toBe(true);
    expect(valid).not.toHaveLength(0);
  });

  it("exposes every required Project field on each record", () => {
    valid.forEach((project) => {
      expect(project).toHaveProperty("id");
      expect(project).toHaveProperty("title");
      expect(project).toHaveProperty("screenshots");
      expect(project).toHaveProperty("description");
      expect(project).toHaveProperty("tech");
    });
  });

  it("resolves links as liveUrl ?? repoUrl ?? none", () => {
    valid.forEach((project) => {
      const resolved = project.liveUrl ?? project.repoUrl ?? "none";
      expect(resolved, `project ${project.id} must resolve a link`).not.toBe(
        "none",
      );
      expect(
        resolved,
        `project ${project.id} must resolve a string`,
      ).toBeTypeOf("string");
    });
  });

  it("uses a unique id for every project (no duplicate data stores, R4)", () => {
    const ids = valid.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("renders a meaningful screenshots[0] on top of each card", () => {
    valid.forEach((project) => {
      expect(project.screenshots.length).toBeGreaterThan(0);
      expect(project.screenshots[0]).toMatch(/^assets\/screenshots\/.+\.png$/);
    });
  });
});
