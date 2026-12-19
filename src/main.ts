// main.ts — Phase 2 app entry (single-responsibility bootstrap).
//
// Job: mount the `#app` render root and stage seams for later phases.
// It intentionally owns NO feature logic — theme (P3), scroll-spy (P5),
// data render (P5), contact form (P6) live in their dedicated modules.
//
// Invariant R5 (no FOWT flash): the theme class is applied before first
// paint by a synchronous inline script injected into <head> (Phase 3);
// the CSS just consumes tokens. main.ts only *stages* that hook — it does
// not run the theme, so there is no render-path dependency on main.ts.

import "./index.css";

// The render layer mounts into this root. It starts empty (or with the
// dev marker below) and is populated by Phase 5 components from projects.json.
const app = document.querySelector<HTMLElement>("#app");

/**
 * Phase-2 dev marker.
 *
 * LIGHT, clearly-marked placeholder so builds visibly progress.
 * MUST be removed / no longer present by Phase 5 (render layer replaces it).
 */
if (app) {
  const marker = document.createElement("h1");
  marker.textContent = "Portfolio (build OK)";
  marker.setAttribute("data-phase", "2-placeholder");
  app.appendChild(marker);
}

/**
 * Staged bootstrap.
 *
 * One entry point that runs the initial boot. Each seam below is filled by
 * its owning phase; the comment above each `// @phase` marks the seam.
 */
function onReady(): void {
  // @phase-3  Theme init — wires src/theme/ to apply html[data-theme] on load.
  //   e.g. import { initTheme } from "./theme/index.ts"; initTheme();

  // @phase-5  Scroll-spy — activates the active nav link on scroll.
  //   e.g. import { initScrollSpy } from "./scrollspy/index.ts"; initScrollSpy();

  // @phase-5  Data render — populates #app from projects.json via components.
  //   e.g. import { renderApp } from "./render/index.ts"; renderApp(app);

  // @phase-6  Contact form — wires the #contact form to the /api/contact Worker.
  //   e.g. import { initContactForm } from "./form/index.ts"; initContactForm();

  // --- Phase 2: mount complete, boot done. Feature hooks above are staged. ---
  console.log("Phase 2 bootstrap complete.");
}

onReady();
