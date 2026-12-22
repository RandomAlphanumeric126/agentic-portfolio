# Progress Tracker

## Current Phase

Phase 3 — Design Tokens & Theming (built & verified green).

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
- vitest: 5 test files, 8 tests, all passing.
- vite build: 0 errors.
- Feature branch: phase-3-subagent-model; main is origin/main. Not merged.
- Final: checked out main; all gates verified green; feature branch left open.

## In Progress

Build / vendor.

## Next Up

Phase 5: final polish / release.

## Open Questions

None.
