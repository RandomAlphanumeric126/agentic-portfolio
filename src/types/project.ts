// Published data contract — the single source of truth for project content (R1, R4, R6).
// Every project renders from `src/data/projects.json` via the render layer; no project
// content is hand-written into markup. Schema and the JSON file stay in sync.

/**
 * The resolved link a project card points at.
 *
 * Driven by link resolution `liveUrl ?? repoUrl ?? none`, expressed in render logic
 * (e.g. `src/utils/` or the render layer), never hard-coded. `screenshots[0]` is shown
 * on top of the card, so index ordering is meaningful.
 */
type CardLink = "live" | "repo" | "none";

/**
 * A single project's data-driven shape.
 *
 * Optional fields are read safely at render time: link resolution is
 * `liveUrl ?? repoUrl ?? fallback`. Both are `?` because a project may expose
 * only a live site, only a repo, or neither (card falls back to `CardLink = "none"`).
 */
interface Project {
  /** Project identifier (used in asset paths, e.g. `assets/screenshots/<id>.png`). */
  id: string;
  /** Project title. */
  title: string;
  /**
   * Screenshots, one 16:9 PNG referenced by relative path.
   * `screenshots[0]` is shown on top of the card.
   */
  screenshots: string[];
  /** Brief project description. */
  description: string;
  /** Tech badges. Literals stay literal where a collection is declared. */
  tech: string[];
  /** Optional live-site URL. Resolved first in `liveUrl ?? repoUrl ?? fallback`. */
  liveUrl?: string;
  /** Optional source-repo URL. Fallback link when `liveUrl` is absent. */
  repoUrl?: string;
}

export type { CardLink };
export type { Project };
