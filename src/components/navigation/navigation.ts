import "./navigation.css";

/**
 * Sticky Nav + scroll-spy — Phase 5.
 *
 * Returns a `<nav class="c-nav">` that is sticky at the top (border-bottom via
 * var(--border-default)) with a scroll-spy that marks the section currently in view,
 * plus a light/dark theme toggle (persisted) and a `Resume` item reachable in ≤2 clicks
 * from the sticky nav. scroll-behavior: smooth is applied globally (main.css).
 *
 * `mount()` builds the DOM and applies the initial active state; `bindScrollSpy()` attaches
 * the scroll + resize listeners that re-key the active state as the user scrolls.
 *
 * @returns the nav DOM.
 */

/** Section ids the scroll-spy keys against; the href anchor of each nav link matches one. */
const SECTION_IDS: readonly string[] = [
  "hero",
  "about",
  "skills",
  "featured",
  "contact",
];

/** localStorage key the theme toggle persists the resolved theme under. */
const STORAGE_KEY = "theme";

/**
 * Typed element factory.
 * @param tag the HTML tag to create.
 * @param cls optional class to add.
 * @returns the created element.
 */
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.classList.add(cls);
  return node;
}

/**
 * Build one nav list item: `<li><a href="#id" class="c-nav__link">label</a></li>`.
 * The anchor href matches the section id so scroll-spy can key off it.
 * @param label the visible label.
 * @param href the section anchor (e.g. `#featured`).
 * @param isActive whether the item is the current section (scroll-spy).
 * @returns the `.c-nav__items > li`.
 */
function navItem(
  label: string,
  href: string,
  isActive: boolean,
): HTMLLIElement {
  const li = el("li");
  if (isActive) li.classList.add("is-active");
  const a = el("a", "c-nav__link");
  a.href = href;
  a.id = `nav-${href.slice(1)}`;
  a.textContent = label;
  li.append(a);
  return li;
}

/**
 * Build the light/dark theme toggle: a single ≥44px button that flips
 * `html[data-theme]`, persists to localStorage, and re-syncs on system change.
 * @returns the `.c-nav__toggle` button.
 */
function makeToggle(): HTMLButtonElement {
  applyInitialTheme();

  const button = el("button", "c-nav__toggle") as HTMLButtonElement;
  button.type = "button";
  button.setAttribute("aria-label", "Toggle light and dark theme");
  button.textContent = "Theme";

  button.addEventListener("click", () => {
    const next: "light" | "dark" =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage may be unavailable; non-fatal for the assembly */
    }
    button.textContent = next === "dark" ? "Light" : "Dark";
  });

  return button;
}

/**
 * Read the persisted (or system) theme and apply it before first paint.
 * localStorage wins over `prefers-color-scheme`; an invalid value falls back to the system.
 */
function applyInitialTheme(): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      applyTheme(stored);
      return;
    }
  } catch {
    /* storage may be unavailable; fall back to the system preference */
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

/**
 * Apply the resolved theme to `<html>` (drives the light / dark token layers).
 * @param theme the theme to apply.
 */
function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.setAttribute("data-theme", theme);
}

/**
 * Mount the sticky nav: brand, section links, a `Resume` CTA, and the theme toggle.
 * @returns the `.c-nav` element.
 */
export function mount(): HTMLElement {
  const nav = el("nav", "c-nav");
  nav.setAttribute("aria-label", "Primary");

  const brand = el("a", "c-nav__brand");
  brand.href = "#hero";
  brand.textContent = "Jon";
  brand.setAttribute("aria-label", "Back to the top of the page");

  const toggle = makeToggle();

  const list = el("ul", "c-nav__items");

  const items: Array<[string, string]> = [
    ["Home", "#hero"],
    ["About", "#about"],
    ["Skills", "#skills"],
    ["Work", "#featured"],
    ["Contact", "#contact"],
  ];

  // Resume: reachable in ≤2 clicks from the sticky nav (also a Hero CTA).
  const resumeItem = el("li");
  resumeItem.classList.add("c-nav__resume");
  const resumeLink = el("a", "c-nav__cta");
  resumeLink.href = "assets/resume/Jon-Paper.pdf"; // TODO v8: real resume PDF
  resumeLink.target = "_blank";
  resumeLink.rel = "noopener noreferrer";
  resumeLink.textContent = "Resume";
  resumeItem.append(resumeLink);

  list.append(...items.map(([label, href]) => navItem(label, href, false)));
  list.append(resumeItem);

  nav.append(brand, list, toggle);
  updateActive(nav);
  return nav;
}

/**
 * Bind the scroll + resize listeners that re-key the active nav item as the user scrolls.
 * The active anchor matches the section whose top has entered the sticky header band.
 */
export function bindScrollSpy(): void {
  const update = () => {
    updateActive(document.querySelector("nav.c-nav") as HTMLElement | null);
  };
  document.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/**
 * Compute the sticky-header band (scroll-spy offset). Falls back to a 50px default if the nav is
 * absent (e.g. in a detached test). Uses the layout box (offsetHeight, floored so a sub-pixel
 * band never under-shoots) rather than a CSS variable — the nav itself sets `--header-height`, so
 * reading it here would create a bootstrap dependency (the band drives the offset *before* any
 * transform). A tiny hysteresis keeps the active anchor stable across the ~1px scroll jitter.
 */
function getHeaderBand(): number {
  const nav = document.querySelector("nav.c-nav") as HTMLElement | null;
  return Math.floor(nav?.offsetHeight ?? 50);
}

/**
 * Update the `is-active` class on each `.c-nav__link` to match the section currently in view.
 * A section is active once its top has scrolled up into the sticky header band.
 * @param nav the nav whose links are keyed (usually the `.c-nav`).
 */
function updateActive(nav: HTMLElement | null): void {
  if (!nav) return;
  const band = getHeaderBand();
  const active = computeActive(band);
  nav.querySelectorAll<HTMLElement>(".c-nav__link").forEach((a) => {
    const id = a.getAttribute("href")?.slice(1) ?? "";
    a.classList.toggle("is-active", id === active);
  });
}

/**
 * Find the active section id: the last section whose top has entered the sticky header band.
 *
 * A section is active once its top has scrolled up into the band. The comparison uses `<=` (the
 * band edge itself counts as "in view") and a small hysteresis `SNAP` so the active anchor stays
 * stable across the ~1px scroll/zoom jitter rather than flickering at the boundary.
 *
 * @param band the sticky header height used as the scroll-spy offset.
 * @returns the active section id (default `hero`).
 */
function computeActive(band: number): string {
  // Hysteresis (px): once a section's header enters the band, keep it active until it scrolls a
  // further `SNAP` away. Prevents the is-active link flickering on sub-pixel scroll movement.
  const SNAP = 8;
  let active = "hero";
  for (const id of SECTION_IDS) {
    const section = document.getElementById(id);
    if (section) {
      const top = section.getBoundingClientRect().top - band;
      // Enter the band, or stay active until it has overshot past the snap threshold.
      if (top <= SNAP) active = id;
    }
  }
  return active;
}
