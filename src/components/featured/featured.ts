import "./featured.css";

import type { CardLink, Project } from "../../types/project";
import { resolveCardHref, resolveCardLink } from "../../utils/link-resolution";

/**
 * Featured (project cards) — Phase 5 (co-located with src/components/featured/featured.css).
 *
 * Cards are FULLY data-driven from `src/data/projects.json` via the `Project` model
 * (R1, R4, R6): no project content is hand-written into markup. `extractCardData` is the
 * single pure mapping from `Project` → card fields; `createCard` renders one `<a>` card;
 * `mount` maps every project to a card and emits the CSS Grid. External live/repo links open
 * in a new tab (`target="_blank"` + `rel="noopener noreferrer"`); `screenshots[0]` is the
 * `<img>` on top with `loading="lazy"` and descriptive alt text (R3).
 */

/** Card link targets that open a new browsing context (external live / repo URLs). */
const externalTargetTypes: CardLink[] = ["live", "repo"];

/** The resolved, card-facing shape of a single project (the data → DOM contract). */
interface CardData {
  image: string;
  title: string;
  description: string;
  tech: string[];
  href: string;
  linkType: CardLink;
}

/**
 * Pure data → card mapping. Derives `image` from `screenshots[0]`, `href` / `linkType` from
 * link resolution (`liveUrl ?? repoUrl ?? none`), and copies title / description / tech verbatim.
 *
 * @param project the data-driven project record.
 * @returns the card-facing fields the render layer needs to build a card.
 */
export function extractCardData(project: Project): CardData {
  const href: string = resolveCardHref(project);
  const linkType: CardLink = resolveCardLink(project);
  const tech: string[] = (project.tech as readonly string[]).map((t) => t);
  const image: string = project.screenshots[0] ?? "";

  return {
    image,
    title: project.title,
    description: project.description,
    tech,
    href,
    linkType,
  };
}

/**
 * Build one `<a>` card from a resolved card. The `<a>` is the whole-link wrapper (click the card).
 * It contains the image (`screenshots[0]`, lazy + descriptive alt), the title (`--text-h3`),
 * the description (`--text-lead`) and the tech badges (`<ul>` / `<li>` as `c-badge`).
 *
 * @param card the resolved card data (`extractCardData`).
 * @returns the card `<a>` element.
 */
export function createCard(card: CardData): HTMLAnchorElement {
  const cardEl = document.createElement("a");
  cardEl.classList.add("c-card");
  cardEl.href = card.href;

  // External links (live / repo) open in a new tab.
  const isExternal = externalTargetTypes.includes(card.linkType);
  if (isExternal) {
    cardEl.target = "_blank";
    cardEl.rel = "noopener noreferrer";
  }

  const image = document.createElement("img");
  image.classList.add("c-card__image");
  image.src = card.image;
  image.alt = `${card.title} — screenshot`;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.classList.add("c-card__body");

  const title = document.createElement("h3");
  title.classList.add("c-card__title");
  title.textContent = card.title;

  const description = document.createElement("p");
  description.classList.add("c-card__desc");
  description.textContent = card.description;

  body.append(title, description);

  const badges = document.createElement("ul");
  badges.classList.add("c-card__badges");

  card.tech.forEach((t) => {
    const li = document.createElement("li");
    li.classList.add("c-badge");
    li.textContent = t;
    badges.append(li);
  });

  cardEl.append(image, body);

  return cardEl;
}

/**
 * Mount the Featured grid: map every project in `projects.json` to a card and emit the
 * CSS Grid (auto-fill / minmax, 1 → 2 → 3 columns mobile → tablet → desktop).
 *
 * @returns a promise resolving to the Featured section DOM.
 */
export function mount(): Promise<HTMLElement> {
  return import("../../data/projects.json").then((mod) => {
    const projects = (mod as { projects: Project[] }).projects;

    const grid = document.createElement("section");
    grid.id = "featured";
    grid.classList.add("c-featured");

    const wrap = document.createElement("div");
    wrap.classList.add("c-featured__wrap");

    const list = document.createElement("div");
    list.classList.add("c-card__grid");

    projects.forEach((project) => {
      list.append(createCard(extractCardData(project)));
    });

    wrap.append(list);
    grid.append(wrap);

    return grid;
  });
}
