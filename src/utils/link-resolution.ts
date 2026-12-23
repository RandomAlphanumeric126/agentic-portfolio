import type { CardLink, Project } from "../types/project";

/**
 * Pure link resolution at the render boundary (R1, R4, R6).
 *
 * The contract is `liveUrl ?? repoUrl ?? none`: a card points at its live site when
 * present, else its source repo, else falls back to `"none"`. The two URL fields are
 * optional, so each is guarded before use. `screenshots[0]` governs which image renders
 * on top of the card and is intentionally independent of this resolution.
 */

/**
 * Resolve the card's link strategy.
 *
 * @param project the data-driven project record.
 * @returns `"live"` when `liveUrl` is present, else `"repo"` when `repoUrl` is present,
 * else `"none"`. Optional fields are read safely (guarded `??`).
 */
export function resolveCardLink(project: Project): CardLink {
  if (project.liveUrl) {
    return "live";
  }
  if (project.repoUrl) {
    return "repo";
  }
  return "none";
}

/**
 * Resolve the href the card actually renders.
 *
 * @param project the data-driven project record.
 * @returns `liveUrl` when present, else `repoUrl`, else the empty string. Optional fields
 * are read safely (guarded `??`); never throws on undefined.
 */
export function resolveCardHref(project: Project): string {
  return project.liveUrl ?? project.repoUrl ?? "";
}
