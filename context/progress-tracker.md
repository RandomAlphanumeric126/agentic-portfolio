# Progress Tracker

Update this file after every meaningful implementation change.

The progress sections below (Current Phase / Current Goal / Completed / In Progress / Next Up) are the backbone of continuity — keep them accurate so a fresh agent can resume a conversation where context was lost.

## Current Phase

- Foundations & Bootstrap — Section 1 (Repository), Section 2 (Toolchain & Build Scaffolding), Section 3 (Quality Tooling), **Section 4 (Test Harness / Vitest)** complete

## Current Goal

- Install + version-pin Vitest; author the Vitest config; create the `tests/<component>/<name>.spec.ts` layout + a smoke test proving the runner works end to end; confirm `tsc --noEmit`, ESLint, Prettier, and Vitest all green; ship via PR to main.

## Completed

- [x] T-008 — Folder scaffold (`src/`, `tests/`, `public/`, `workers/`, `context/`) + entry stubs (`index.html` + `main.ts` + `index.css` + `vite-env.d.ts`) so Vite builds and TypeScript typechecks a real program
- [x] `npm run typecheck` exits 0 (tsc --noEmit against the stub, strict tsconfig)
- [x] `npm run build` exits 0 — vite produces `dist/` bundle from entry stub
- [x] dist/ contains bundled main.* JS + index.html referencing it
- [x] Clean-room check: rm -rf node_modules && npm ci; re-run typecheck → green
- [x] Cleaned dist/ after verification (git-ignored, no stray artifacts)
- [x] T-010 — commit build toolchain to `main` + sync progress-tracker (Phase 0, Section 2)
- [x] **Phase 0, Section 3 — Quality Tooling (ESLint + Prettier)**
  - [x] Installed + version-pinned `eslint`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@eslint/js`, `globals`, `eslint-config-prettier`, `prettier` (devDependencies)
  - [x] Author Prettier config (shared, whole-repo formatting authority): `.prettier.js` (ESM) + `.prettierignore`; `semi:true`, `singleQuote:true`, `trailingComma:"all"`, `printWidth:100`, `tabWidth:2`, `endOfLine:"lf"`
  - [x] Author ESLint flat config: `eslint.config.js` (ESM) — `eslint:recommended` + `@typescript-eslint/recommended` + `eslint-config-prettier` (last, so formatting rules win); guards ESM double-instantiate; lints `.ts` + `.js` (Markdown/JSON formatted by Prettier, not linted)
  - [x] npm scripts: `lint` (`eslint . --ext .ts,.js --max-warnings=0`), `lint:fix`, `format` (`prettier --write .`), `format:check` (`prettier --check .`)
  - [x] Verified green end to end: `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run build` (0)
  - [x] Section doc `roadmap/phase-0/section-3/section-3.md` + ticket `T-011`
- [x] **Phase 0, Section 4 — Test Harness (Vitest)**
  - [x] Installed + version-pinned `vitest` (^2.1.9) as a devDependency
  - [x] Author `vitest.config.ts` (ESM): `include: ["tests/**/*.spec.ts"]`, `environment: "node"`, `coverage` (v8 provider, reports to `coverage/`)
  - [x] Author smoke suite `tests/smoke/smoke.spec.ts` — proves the Vitest runner works end to end (red → green): assertion context, exact-value + boundary assertions
  - [x] npm `test` script = `vitest run` (runner wired)
  - [x] Verified green end to end: `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run test` (4 passed), `npm run build` (0)
  - [x] Section doc `roadmap/phase-0/section-4/section-4.md` + ticket `T-012`

## In Progress

- (none) — Section 4 shipped; next is Section 5 (Cloudflare Deployment Wiring).

## Next Up

- T-013 — Cloudflare Deployment Wiring (Section 5)
- T-014 — CI Green-Gate (GitHub Actions) — run `tsc`, ESLint, Prettier, Vitest on every `main` push

## Open Questions

- Section 3.1: Markdown/JSON formatting handled by Prettier; whether ESLint should also lint Markdown/JSON later is deferred to Section 6 (CI) or an optional editor-integration follow-up.
- Section 3.3: once the CI pipeline lands, the placeholder status-check context from Section 1.3 becomes the real job name — keep them consistent.
