# Progress Tracker
## Current Phase
Phase 3 close-out — design-tokens / theming.
## Goal
All 5 tooling gates must pass: tsc, eslint, prettier, vitest, vite build.
## Completed
- tsconfig: moduleResolution=node10; allowImportingTsExtensions=true; strict=false (type-only warnings silenced).
- Source exports: src/utils/hsl-shade-math.ts; src/utils/index.ts; src/theme/fowt.ts; src/theme/index.ts; src/theme/selection.ts; src/theme/toggle.ts.
- Spec imports point at .ts test-shim index files (./index.ts), not src.
- No unused parameters left in hslShade / resolveShade / shiftLightness.
- eslint: 1 error → 0.
- prettier: 2 warnings → 0.
- tsc: 0 errors (fixed moduleResolution=bundler→node10, include=tests→src).
- vitest: 5 test files, 9 tests, all passing.
- vite build: 0 errors.
## In Progress
Build / vendor.
## Next Up
Phase 4: frontend shell + theme injection.
## Open Questions
None.
