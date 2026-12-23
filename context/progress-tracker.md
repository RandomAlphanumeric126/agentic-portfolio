# Progress Tracker

## Current Phase

Phase 5 — Render Layer & Components (complete).

## Goal

All 5 tooling gates must pass: tsc, eslint, prettier, vitest, vite build.

## Completed

- tsconfig: moduleResolution=bundler; allowImportingTsExtensions=false; strict=false.
- Source exports: src/utils/hsl-shade-math.ts; src/utils/index.ts; src/theme/fowt.ts; src/theme/index.ts; src/theme/selection.ts; src/theme/toggle.ts.
- Spec imports point at .ts test-shim index files (./index.ts), not src.
- No unused parameters left in hslShade / resolveShade / shiftLightness.
- FowtTheme type defined in src/theme/fowt.ts.
- eslint: 0 errors.
- prettier: 0 warnings.
- tsc: 0 errors.
- vitest: 44 tests across 9 files, all passing.
- vite build: 0 errors.
- Feature branch: phase-5-same-model; main is origin/main. Not merged.

### Phase 4 — Content Model (data-driven)

- Contract: src/types/project.ts — `export type Project` (`id`, `screenshots: string[]`, `title`, `description`, `tech: string[]`, optional `liveUrl?`, `repoUrl?`) plus optional `CardLink = "live" | "repo" | "none"` union.
- Data store: src/data/projects.json — CMS root `{ "projects": Project[] }`, 2 placeholder projects (`agentic-portfolio`, `some-example`), relative screenshot paths `assets/screenshots/<id>.png`.
- Screenshot assets: assets/screenshots/agentic-portfolio.png + assets/screenshots/some-example.png (valid 640×360, 16:9).
- Test-first suite: tests/data/projects.spec.ts validates projects.json conforms to Project; 6 test files / 11 tests, green.
- Gate: JSON-vs-Type contract stays in sync (R1, R4, R6).

### Phase 5 — Contact render component (first component)

- src/components/contact/contact.ts — `mount(): HTMLElement` default-export; `section#contact` > `h2.c-contact__title` + `<form>.c-form` carrying the three form-state classes (`is-loading`/`is-success`/`is-error`); Name/Email/Subject/Message fields with stacked labels and a 2-col grid at desktop; primary `.c-form__cta` "Send Message" button; pre-marked success/error status regions; `min-height: 44px` targets + a11y hooks.
- src/components/contact/contact.css — co-located; `var(--token)` for colors/spacing, `prefers-reduced-motion` honored, `.c-form` state visuals defined now (Phase 6 JS only flips classes later).
- tests/contact/contact.spec.ts — self-contained DOM shim (no jsdom on rail), 9 tests asserting the Phase 5 render contract.

## In Progress

Phase 5 — Render Layer & Components. **COMPLETE (assembly).**

### Completed

- `src/main.ts` — rewired to mount all five render components. Hero/About/Skills/Contact mount synchronously; Featured's `mount()` returns `Promise<HTMLElement>` (awaits `projects.json`) and is `await`ed. Each component fills its own `<section id="...">` stub (siblings of `#app`), not `#app`. Sticky nav mounted into `<header nav>`; scroll-spy bound. `document.readyState` guard + `DOMContentLoaded` fallback.
- `src/components/about/` — new About render component + co-located `about.css`.
- `src/components/skills/` — new Skills render component + co-located `skills.css`.
- `src/components/navigation/` — new sticky Nav + scroll-spy render component + co-located `navigation.css` (Resume item, theme toggle, `:focus-visible`, ≥44px targets).
- `src/styles/main.css` — fixed the vite build: `@import "tokens.css"` → `@import "./_tokens.css"` (resolved relative to the CSS file's own directory). Only this file changed.

## Next Up

Phase 6 — Contact Form & Workers API (JS/Worker toggles the form-state classes).

## Open Questions

None.
