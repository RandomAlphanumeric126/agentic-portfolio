import "./hero.css";

/**
 * Hero section — Phase 5 (static markup for v1; copy promoted to the data model later,
 * per the roadmap's Content Model). Renders the author name, subtitle, lead copy and the
 * two CTAs ("View Work" -> #featured, "Resume" -> placeholder PDF).
 *
 * Returns the hero root DOM; the intro motion + `prefers-reduced-motion` handling live in
 * the co-located hero.css (no IntersectionObserver for v1 — scroll-reveal is a v2 defer).
 */
export function mount(): HTMLElement {
  const section = document.createElement("section");
  section.id = "hero";
  section.setAttribute("aria-labelledby", "hero-title");
  section.classList.add("c-hero");

  const inner = document.createElement("div");
  inner.classList.add("c-hero__inner");

  const eyebrow = document.createElement("span");
  eyebrow.classList.add("c-hero__eyebrow");
  eyebrow.textContent = "AI-Native · Developer";

  const name = document.createElement("h1");
  name.id = "hero-title";
  name.classList.add("c-hero__title");
  name.textContent = "Jon";

  const subtitle = document.createElement("h2");
  subtitle.classList.add("c-hero__subtitle");
  subtitle.textContent = "Web Developer (AI-Native)";

  const lead = document.createElement("p");
  lead.classList.add("c-hero__lead");
  lead.textContent =
    "AI-Native web developer crafting fast, accessible, single-page " +
    "experiences with vanilla TypeScript. I turn data-driven architecture " +
    "and thoughtful motion into polished, shipped products.";

  const viewWork = document.createElement("a");
  viewWork.classList.add("c-hero__cta", "c-hero__cta--primary");
  viewWork.textContent = "View Work";
  viewWork.href = "#featured";
  viewWork.setAttribute("aria-label", "View featured projects");

  const resume = document.createElement("a");
  resume.classList.add("c-hero__cta", "c-hero__cta--secondary");
  resume.textContent = "Resume";
  resume.href = "assets/resume/Jon-Paper.pdf"; // TODO v8: real resume PDF
  resume.target = "_blank";
  resume.rel = "noopener noreferrer";

  const group = document.createElement("div");
  group.classList.add("c-hero__cta-group");
  group.append(viewWork, resume);

  inner.append(eyebrow, name, subtitle, lead, group);
  section.append(inner);

  return section;
}
