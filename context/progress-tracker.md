# Progress Tracker

## Completed

### Phase 0 — Project scaffolding
- FOVT / monochrome dark mode helper (src/theme/fowt.ts)
- FOVT script (index.html `<head>`)
- `theme-selection` suite (tests/theme/ + src/theme/selection.ts)
- Toggle UI (src/theme/toggle.ts + index.html nav)
- localStorage key `data-theme`
- HSL token system (src/utils/hsl-shade-math.ts)
- Test harness (tests/, vitest.config.ts)

### Phase 1 — Pure-logic test suite
- HSL shade-math: 21 tests
- Theme selection: 3 tests
- Theme toggle: 3 tests
- Smoke: 4 tests
- Total: 31 tests

### Phase 2 — Build verification
- `vite build` → dist/ (5 modules, 1.1 KB gzipped)
- `tsc --noEmit` → 0 errors

### Phase 3 — Design Tokens & Theming ✅
- HSL Token System: src/utils/hsl-shade-math.ts
- Theme Selection Logic: src/theme/selection.ts
- FOWT Fix: synchronous inline <head> script in index.html
- Theme Toggle UI: src/theme/toggle.ts + index.html nav button
- localStorage key: data-theme
- CI green gate: all 5 commands pass

## Open Questions

- `theme-color` meta + Cloudflare deploy seam are separate from Phase 3 and not yet specified.
- The hero/about/skills/featured/contact sections are stubbed; real content is a follow-up.

## Current Phase
Phase 3 — Design Tokens & Theming, build verified.

## Next Up
Phase 4.
