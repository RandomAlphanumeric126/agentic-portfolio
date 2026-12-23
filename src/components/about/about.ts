import "./about.css";

/**
 * About section — Phase 5 (co-located with src/components/about/about.css).
 *
 * Intro / lead-copy section (--text-lead). Static markup for v1: the real author copy
 * lands later via the data model. Renders the section heading and a lead paragraph; no
 * IntersectionObserver scroll-reveal yet (deferred to v2). Pure layout / a11y only.
 *
 * @returns the About section DOM.
 */
export function mount(): HTMLElement {
  const section = document.createElement("section");
  section.id = "about";
  section.setAttribute("aria-labelledby", "about-title");
  section.classList.add("c-about");

  const inner = document.createElement("div");
  inner.classList.add("c-about__inner");

  const title = document.createElement("h2");
  title.id = "about-title";
  title.classList.add("c-about__title");
  title.textContent = "About";

  const lead = document.createElement("p");
  lead.classList.add("c-about__lead");
  lead.textContent =
    "I am a data-driven web developer who treats a repo as the access-control layer " +
    "and specs as the source of truth. I build fast, accessible, single-page experiences " +
    "with vanilla TypeScript, letting co-located components and tokens keep the interface consistent.";

  inner.append(title, lead);
  section.append(inner);

  return section;
}
