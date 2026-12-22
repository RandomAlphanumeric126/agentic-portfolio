# Progress Tracker

## Current Phase

Phase 4 — Content Model (data-driven) (built & verified green).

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
- vitest: 6 test files, 11 tests, all passing.
- vite build: 0 errors.
- Feature branch: phase-4-same-model; main is origin/main. Not merged.

### Phase 4 — Content Model (data-driven)

- Contract: src/types/project.ts — `export type Project` (`id`, `screenshots: string[]`, `title`, `description`, `tech: string[]`, optional `liveUrl?`, `repoUrl?`) plus optional `CardLink = "live" | "repo" | "none"` union.
- Data store: src/data/projects.json — CMS root `{ "projects": Project[] }`, 2 placeholder projects (`agentic-portfolio`, `some-example`), relative screenshot paths `assets/screenshots/<id>.png`.
- Screenshot assets: assets/screenshots/agentic-portfolio.png + assets/screenshots/some-example.png (valid 640×360, 16:9).
- Test-first suite: tests/data/projects.spec.ts validates projects.json conforms to Project; 6 test files / 11 tests, green.
- Gate: JSON-vs-Type contract stays in sync (R1, R4, R6).

## In Progress

Phase 4 complete.

## Next Up

Phase 5 — Render Layer & Components.

## Open Questions

None.
