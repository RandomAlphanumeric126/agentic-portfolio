import "./skills.css";

/**
 * Skills section — Phase 5 (co-located with src/components/skills/skills.css).
 *
 * Skill tags / badges using mono accents. Static for v1 (the badge list is authored here;
 * the data model may promote it later). Lays the badges out in a responsive CSS Grid
 * (auto-fill / minmax) so they reflow 1 → many columns on wide screens.
 *
 * @returns the Skills section DOM.
 */

/** The authored skill set rendered as mono badges (v1 static list). */
const SKILLS: readonly string[] = [
  "TypeScript",
  "Vanilla TS",
  "Vite",
  "Vitest",
  "Cloudflare Pages",
  "Cloudflare Workers",
  "HSL / Theming",
  "a11y",
  "Responsive",
];

/**
 * Build one skill badge (<span class="c-skill">label</span>).
 * @param label the skill text rendered in the mono badge.
 * @returns the `.c-skill` span.
 */
function createSkill(label: string): HTMLSpanElement {
  const skill = document.createElement("span");
  skill.classList.add("c-skill");
  skill.textContent = label;
  return skill;
}

export function mount(): HTMLElement {
  const section = document.createElement("section");
  section.id = "skills";
  section.setAttribute("aria-labelledby", "skills-title");
  section.classList.add("c-skills");

  const inner = document.createElement("div");
  inner.classList.add("c-skills__inner");

  const title = document.createElement("h2");
  title.id = "skills-title";
  title.classList.add("c-skills__title");
  title.textContent = "Skills";

  const grid = document.createElement("div");
  grid.classList.add("c-skills__grid");

  SKILLS.forEach((label) => grid.append(createSkill(label)));

  inner.append(title, grid);
  section.append(inner);

  return section;
}
