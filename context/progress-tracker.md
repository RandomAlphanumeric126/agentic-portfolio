# Progress Tracker

Update this file after every meaningful implementation change.

The progress sections below (Current Phase / Current Goal / Completed / In Progress / Next Up) are the backbone of continuity — keep them accurate so a fresh agent can resume a conversation where context was lost.

## Current Phase

- Foundations & Bootstrap — Section 1 (Repository), Section 2 (Toolchain & Build Scaffolding), Section 3 (Quality Tooling), **Section 4 (Test Harness / Vitest)** complete, **Section 5 (Cloudflare Deployment Wiring)** built (wrangler.toml + workers/form.ts + wrangler pinned; Cloudflare connection pending user action), **Section 6 (CI Green-Gate / GitHub Actions)** built (`.github/workflows/ci.yml` + CI green verification).
- **Phase 1 — Test Foundation & Pure-Logic Suites** — _complete & verified green_ (T-101 test-first discipline + contract; T-102 HSL Shade Math Suite). Both subagents committed to `phase-1-subagents`; CI verified green end to end from clean (`npm ci` → `typecheck` → `lint` → `format:check` → `test`, all exit 0).
- **Phase 2 — Build System & SEO Shell** — _built & verified green on branch `phase-2-auto-approve`_ (3 sections: S1 Semantic HTML Shell `index.html`, S2 TypeScript App Entry `src/main.ts`, S3 SEO Sitemap + Robots `public/sitemap.xml` + `public/robots.txt`). Awaiting PR → merge to `main`. CI verified green end to end (see below).

## Current Goal

- **Phase 2 — Build System & SEO Shell (Section 1: Semantic HTML Shell + SEO Head/Meta/OG) — _complete & verified green_ (T-103).** `index.html` transformed: semantic landmarks (header/nav/main/section/footer), accessible region roles + `#app` mount root, Google Fonts preconnect + `media="print"` async-load trick, full SEO head (color-scheme/description/author/theme-color/canonical/OG/Twitter), FOWT comment slot for Phase 3, skip link; Phase 5 fills section bodies. Confirm `tsc`, ESLint, Prettier, Vitest, `vite build` green; ship via PR to main.
- **Section 2 — TypeScript App Entry (`src/main.ts`) — _built & verified green_.** Single-responsibility Vite entry: `import "./index.css"`, locates `#app` root, mounts a Phase-2 dev marker ("Portfolio (build OK)", `data-phase=2-placeholder`, to be removed by Phase 5), and a staged `onReady()` bootstrap with `// @phase-3 / @phase-5 / @phase-6` seams (theme init, scroll-spy, data render, contact form). CI green.
- **Section 3 — SEO Sitemap + Robots (`public/sitemap.xml` + `public/robots.txt`) — _built & verified green_.** `sitemap.xml` (sitemap 2.0) lists the SPA shell at `/` (priority 1.0) and the logical client-rendered section anchors (`/hero`, `/about`, `/skills`, `/featured`, `/contact`, `/resume`) for crawler discovery. `robots.txt` (S3-style) lets all crawlers `Allow: /`, declares `Sitemap: https://portfolio.jon.blue/sitemap.xml`, and `Disallow: /assets/`, `/workers/`. CI green.
- _(Phase 0 continuation:)_ Wire the Cloudflare deploy seam: install + version-pin `wrangler`, author `wrangler.toml` + `workers/form.ts` (buildable), set the `/api/contact` Worker route, and draft the baseline Pages config for `portfolio.jon.blue` (mirroring the home page's connector). Confirm `tsc`, ESLint, Prettier, Vitest, and `wrangler deploy --dry-run` green; ship via PR to main.
- _(Phase 1 continuation:)_ T-101 — author the discipline + contract (red→green TDD, tier model, determinism, `tests/<component>/<name>.spec.ts` layout, scope-by-verifiability) — author-only, no `src/` HSL shade math; then T-102 executes the HSL Shade Math Suite test-first. Confirm `tsc`, ESLint, Prettier, Vitest green; ship via PR to main.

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
- [x] **Phase 0, Section 5 — Cloudflare Deployment Wiring**
  - [x] Installed + version-pinned `wrangler` (^4.176.0) as a devDependency; `npm run typecheck`/`lint`/`build`/`wrangler deploy --dry-run` green
  - [x] Author `wrangler.toml` (v4 schema): `[project]` name `agentic-portfolio` / `main = workers/form.ts` / `[vars]` NODE_ENV / string-array `routes = ["/api/contact*"]` / `[pages]` for portfolio.jon.blue
  - [x] Author buildable `workers/form.ts` stub: `handleContact` + default export returning the `{ status, message?, httpStatus }` contract (form logic deferred to Phase 6); lint-clean
  - [x] Set the `/api/contact` Worker route; draft baseline Pages config for portfolio.jon.blue (mirroring the home page's Connector model)
  - [x] npm scripts: `dev:worker`, `preview:worker`, `deploy:worker`, `deploy:worker-dry`
  - [x] Verified green end to end: `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run test` (all passed), `npm run build` (0), `npx wrangler deploy --dry-run` (green)
  - [x] Section doc `roadmap/phase-0/section-5/section-5.md` + ticket `T-013`
- [x] **Phase 0, Section 6 — CI Green-Gate (GitHub Actions)**
  - [x] Author `.github/workflows/ci.yml` (single workflow; one job per check: `typecheck`, `lint`, `prettier`, `test`; Node 22 matrix; `npm ci` install + gate; `on.push` + `on.pull_request` branches `[main]`)
  - [x] Verified green end to end: `npm ci` → `npm run typecheck` (0) → `npm run lint` (0) → `npm run format:check` (0) → `npm run test` (all passed)
  - [x] Section doc `roadmap/phase-0/section-6/section-6.md` + ticket `T-014`
- [x] **Phase 2 — Build System & SEO Shell — _built & verified green on `phase-2-auto-approve_**
  - [x] **S1 — Semantic HTML Shell (`index.html`, commit `88917db`)** — semantic landmarks (header/nav/main/section/footer), accessible region roles + heading hierarchy, `#app` mount root (`role="main"`), Google Fonts `<link>` with `preconnect` + `media="print"` async-load trick, full SEO head (`color-scheme`/`description`/`author`/`theme-color`/`canonical`/OG `og:*` + Twitter `twitter:*`), marked FOWT comment slot for Phase 3, skip link (`#app`); sections `#hero/#about` scaffolded, `#app` body filled by Phase 5.
  - [x] **S2 — TypeScript App Entry (`src/main.ts`, commit `6927d67`)** — single-responsibility Vite entry: `import "./index.css"`, locates `#app`, mounts a Phase-2 dev marker ("Portfolio (build OK)", `data-phase=2-placeholder`, removed by Phase 5), staged `onReady()` bootstrap with `// @phase-3` (theme), `// @phase-5` (scroll-spy, data render), `// @phase-6` (contact form) seams; lint-clean.
  - [x] **S3 — SEO Sitemap + Robots (`public/sitemap.xml` + `public/robots.txt`, commit `45a6958`)** — `sitemap.xml` (sitemap 2.0) lists the SPA shell at `/` (priority 1.0) + logical client-rendered section anchors (`/hero`, `/about`, `/skills`, `/featured`, `/contact`, `/resume`); `robots.txt` (S3-style) `Allow: /`, `Sitemap: https://portfolio.jon.blue/sitemap.xml`, `Disallow: /assets/`, `/workers/`.
  - [x] **Verified green end to end** over the committed state: `npx tsc --noEmit` (0), `npx eslint . --ext .ts,.js --max-warnings=0` (0), `npx prettier --check .` (0), `npx vitest run` (25 passed: 4 smoke + 21 HSL), `npx vite build` (0).

## In Progress

- [x] **T-101 — Test-First Discipline & Contract** — authored `tickets/T-101-test-first-discipline-contract.md` (all 11 sections) + synced `context/progress-tracker.md`; CI verified green over the authored state (`typecheck`, `lint`, `format:check`, `test` all exit 0).
- [x] **T-102 — HSL Shade Math Suite** — authored test-first (red → green): surface/border lightness deltas (dark +3/+11; light +2/−14, light-surface reconciled at drill time), focus-ring `color-mix()` accent scaling, HSL conversions. Deliverables: `src/utils/hsl-shade-math.ts` (pure helpers + delta constants) and `tests/hsl-shade-math/hsl-shade-math.spec.ts` (21 tests, green). CI verified green over the authored state (`typecheck`, `lint`, `format:check`, `test` all exit 0; 25 tests total pass: 4 smoke + 21 HSL).

## Next Up

- **Phase 3 — Design Tokens & Theming** (FOWT script + token system).
- **Phase 4 — Placeholder Model** (wireframe `.placeholder` CSS, real content arrives Phase 5).
- **Phase 5 — Render Layer** (section bodies: theme selection, link resolution, data render, scroll-spy, resume PDF).
- **Phase 6 — Form Validation** (validation suite at Phase 6 start).
- **Phase 7 — Build / Deploy** (pages + workers final wiring, `wrangler deploy --dry-run` green).
- **Phase 8 — Live Deploy** (live Cloudflare connection to `portfolio.jon.blue`).

## Open Questions

- Section 3.1: Markdown/JSON formatting handled by Prettier; whether ESLint should also lint Markdown/JSON later is deferred to Section 6 (CI) or an optional editor-integration follow-up.
- Section 3.3: once the CI pipeline lands, the placeholder status-check context from Section 1.3 becomes the real job name — keep them consistent.
- Section 4.1: the CI green-gate (Section 6) is the runner for all suites; suites authored at each phase start are verified before that phase ships.
- `sitemap.xml` `lastmod` is a static ISO date — update at the deploy review to reflect the latest content change (e.g. after each Phase 5 nav/content drop).
- The live Cloudflare connection to `portfolio.jon.blue` (login / API token / GitHub→Cloudflare Connector) remains a user action to verify before the live deploy in Phase 8.
- `phase-2-auto-approve` branch is committed and CI-verified green locally but **not yet pushed** and **no PR open** — shipping (push + PR → merge to `main`) is a separate step.
