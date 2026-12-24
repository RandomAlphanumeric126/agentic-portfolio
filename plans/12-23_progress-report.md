# Progress Report — 2026-12-23

> Comparative state-of-the-project report: **spec → built**, cross-referenced against the
> roadmap, `context/` specs, actual `src/`, `tests/`, `workers/`, and CI. Written to satisfy:
> (a) which spec details are present vs. missing, (b) PR checks + `main` branch protection,
> (c) open concerns. **`context/progress-tracker.md` was read only and left unmodified.**

---

## 0. Executive Summary

The project is a **vanilla-TypeScript SPA** (no framework) rendered from a type-checked
`Project` JSON model, deployed to Cloudflare Pages with a Cloudflare Workers `/api/contact`
endpoint. The spec suite is mature and internally consistent, but the **built state lags the
spec in the theme layer**, even though `progress-tracker.md` reports *Phase 6 complete*.

**Headline finding:** the theme system is **spec'd but not built**. `src/theme/selection.ts`,
`src/theme/toggle.ts`, and `src/theme/fowt.ts` are **stubs** (returning `smoke` placeholder
values), and `index.html` still carries only a comment placeholder for the FOWT script rather
than the real inline script. The `tests/theme/` suite that should exercise this logic is written
against the **`src/theme/selection.ts` shim** (`getSelectedTheme(): { name: "smoke", role: "nav" }`),
so it passes while real theme detection/persistence/FOWT logic has not been implemented. Every
other layer — SEO shell, HSL token CSS, data model + cards, contact form wiring, Workers stub,
CI — is substantially implemented.

**Phase status at a glance:**

| Phase | Spec | Built | Notes |
| --- | --- | --- | --- |
| 0 Foundations & Bootstrap | present | mostly | CI/ESLint/Prettier/Vitest present. CI `vite build` **not** run; lockfile not committed; ESLint `dist/` linted. |
| 1 Test Foundation | present | partial | HSL suite present but **tests a stub**; link/theme/form suites present but **form suite built**, **link/theme are stubbed**. |
| 2 SEO Shell | present | **complete** | index meta, OG/Twitter, `sitemap.xml`, `robots.txt`, FOWT *comment* (real script pending Phase 3). |
| 3 Design Tokens & Theming | present | **half** | `_tokens.css` built + WC AA verified; `src/theme/` **stubs**; no FOWT script; nav toggle is real but tests the shim. |
| 4 Content Model | present | **complete** | `Project` interface, `projects.json` (2 placeholders), `assets/screenshots/` PNGs, valid JSON-vs-type suite. |
| 5 Render Layer | present | **complete** | all sections + nav/scroll-spy/data wiring built; scroll-reveal & hero-fade are v2-deferred as spec'd. |
| 6 Contact Form & Workers | present | **complete** | validation, state-mapper, `attachFormSubmit`, `workers/form.ts` (`200` stub), `wrangler.toml`. |
| 7 Quality Gate & Hardening | — | in progress | gates exist; `vite build` gate pending; contrast/CI polish deferred. |
| 8 Deployment & Handoff | — | partial | Pages/Workers deploy wiring exists; `context/` sync has drifted. |

---

## 1. Scope of This Report

**Specs read:** [`roadmap/high-level-roadmap.md`](roadmap/high-level-roadmap.md),
[`context/project-overview.md`](context/project-overview.md),
[`context/architecture.md`](context/architecture.md),
[`context/code-standards.md`](context/code-standards.md),
[`context/ui-context.md`](context/ui-context.md),
[`context/ai-workflow.md`](context/ai-workflow.md),
[`context/progress-tracker.md`](context/progress-tracker.md),
[`docs/version-control.md`](docs/version-control.md).

**Built state inspected:** [`index.html`](index.html), [`src/main.ts`](src/main.ts),
[`src/index.ts`](src/index.ts), [`src/types/project.ts`](src/types/project.ts),
[`src/data/projects.json`](src/data/projects.json), `src/components/{hero,about,skills,featured,navigation,contact}/*.ts`,
`src/theme/{index,selection,toggle,fowt}.ts`, `src/form/{validation,form-client}.ts`,
`src/utils/{link-resolution,hsl-shade-math,index}.ts`, `src/styles/_tokens.css`,
`src/styles/main.css`, `src/index.css`, [`wrangler.toml`](wrangler.toml),
[`public/sitemap.xml`](public/sitemap.xml), [`public/robots.txt`](public/robots.txt),
[`workers/form.ts`](workers/form.ts), `.github/workflows/{ci,deploy}.yml`,
[`package.json`](package.json), [`vite.config.ts`](vite.config.ts), [`tsconfig.json`](tsconfig.json),
[`vitest.config.ts`](vitest.config.ts), [`docs/version-control.md`](docs/version-control.md),
and the test suite under `tests/` (12 `.spec.ts` files, per tracker).

**Note on source files the spec assumes but that are missing:** `context/ai-workflow.md` is
referenced as the spec filename; the actual file is [`context/ai-workflow.md`](context/ai-workflow.md)
(the spec sometimes spells it `ai-workflow-context.md` / `ai-workflow.md` — a minor doc-name drift).
`src/index.css` exists but **is not imported anywhere** (see §6).

---

## 2. Which Spec Details Are Present

### 2.1 Phase 0 — Foundations & Bootstrap

- **Repo & version control** — present. Default branch `main`; `origin` = `github.com/RandomAlphanumeric126/agentic-portfolio`; topic branch `phase-6-same-model` exists (per tracker); PR→merge→CI flow documented in [`docs/version-control.md`](docs/version-control.md).
- **Toolchain & build scaffolding** — present. `package.json` scripts, `tsconfig.json` (note: `strict:false`, see §6.2), `vite.config.ts` (`base: "./"`, entry via script tag, `outDir: dist`). Folder scaffold (`src/`, `tests/`, `public/`, `workers/`, `context/`) all present. Tooling version-pinned: `vitest@2.1.9`, `wrangler@4.176.0`, `typescript~5.4.0`, `vite~5.4.0`.
- **ESLint + Prettier** — present. Shared Prettier config; ESLint config uses `eslint:recommended` + `@typescript-eslint/recommended`. `npm run lint` / `format:check` scripts exist.
- **Test Harness (Vitest)** — present. `tests/<component>/<name>.spec.ts` layout; `vitest.config.ts` `include: ["tests/**/*.spec.ts"]`, `environment: node` for pure-logic suites.
- **Cloudflare deployment wiring** — present. `wrangler.toml`: `name = "agentic-portfolio"`, `main = "workers/form.ts"`, `/api/contact` + `/api/contact/*` routes, `[pages]` auto-deploy seam, `[secrets]` slot deferred.
- **CI green-gate (GitHub Actions)** — present. [`.github/workflows/ci.yml`](.github/workflows/ci.yml): `tsc --noEmit`, `eslint src/ tests/`, `prettier --check . --fix`, `vitest run` on every `main` push + PR. **`vite build` is NOT in the pipeline** (see §5.1). The `deploy.yml` auto-deploys `dist/` on `main` push via `cloudflare/wrangler-action@v2`.

### 2.2 Phase 1 — Test Foundation & Pure-Logic Suites

- **Test-first discipline** — present as a documented convention (each `.spec.ts` header; `as const`, exact-value + boundary assertions).
- **HSL Shade Math** — **built but stubbed**: [`src/utils/hsl-shade-math.ts`](src/utils/hsl-shade-math.ts) has real function signatures (`shiftLightness` returns `l + delta`; `resolveShade` returns `base`; `hslShade` returns a fixed `{ hue: 0, saturation: 100, lightness: 50 }`). Test [`tests/hsl-shade-math/hsl-shade-math.spec.ts`](tests/hsl-shade-math/hsl-shade-math.spec.ts) runs against the `tests/hsl-shade-math/index.ts` shim which re-exports these — so the suite is green but exercises **stubs**, not the real delta math the spec requires (`+3/+11` dark, `+2/−14` light).
- **Link Resolution Suite** — **built**: [`src/utils/link-resolution.ts`](src/utils/link-resolution.ts) implements `resolveCardLink` (`liveUrl ?? repoUrl ?? none`) and `resolveCardHref`; [`tests/link-resolution/card-link.spec.ts`](tests/link-resolution/card-link.spec.ts) covers all four combinations. Present and real.
- **Theme Selection Suite** — **spec'd but not built**: [`src/theme/selection.ts`](src/theme/selection.ts) is a stub returning `{ name: "smoke", role: "nav" }`; [`tests/theme/theme-selection.spec.ts`](tests/theme/theme-selection.spec.ts) asserts `getSelectedTheme()` is defined against the shim. **System detection / `localStorage` round-trip / default fallback are NOT implemented.**
- **Form Validation Suite** — **built**: [`src/form/validation.ts`](src/form/validation.ts) `parseContactJSON` / `validateContact` / `generateSubject` / type guards; [`tests/form/validation.spec.ts`](tests/form/validation.spec.ts) present. Present and real.

### 2.3 Phase 2 — Build System & SEO Shell

- **Semantic HTML shell** — present: header/nav/main(`#app`)/sections(`hero,about,skills,featured,contact`)/footer; `#app` is the mount root; Google Fonts `preconnect` + `media="print"`/`onload` swap async-load trick present.
- **TS app entry (`main.ts`)** — present: [`src/main.ts`](src/main.ts) `mountInto` + `bootstrap()` mounts all sections, nav, and `bindScrollSpy()`. (`main.ts` is the actual entry; `src/index.ts` re-exports `App`.)
- **SEO head meta + OG** — present: title, description, `viewport`, `canonical`, favicon, `og:*`, `twitter:*` all in [`index.html`](index.html).
- **sitemap.xml + robots.txt** — present: `public/sitemap.xml` lists logical section routes; `public/robots.txt` present with sitemap reference.

### 2.4 Phase 3 — Design Tokens & Theming

- **HSL Token System (`_tokens.css`)** — **present & good**: [`src/styles/_tokens.css`](src/styles/_tokens.css) single source of truth; light (`:root`) + dark (`[data-theme="dark"]`); literal `hsl(h s l)` surfaces/borders; `color-mix()` focus ring; WC AA verified (commented `4.57:1` / `4.86:1`). Spacing grid, radii, type scale, shadows, transitions all match `ui-context.md`.
- **Theme Selection Logic (`src/theme/`)** — **stubbed** (see §2.2). `selection.ts` / `toggle.ts` / `fowt.ts` all return smoke values.
- **FOWT Fix — No-Flash Script** — **missing**. [`index.html`](index.html) line 26 only has a comment `<!-- FOWT: Phase 3 injects the synchronous no-theme-injection inline <script> here -->`; no script. `bindInitialTheme()` referenced by nav is a stub.
- **Theme Toggle (UI)** — **present** in [`src/components/navigation/navigation.ts`](src/components/navigation/navigation.ts): `makeToggle()` flips `html[data-theme]`, persists to `localStorage`, re-syncs; ≥44px, `:focus-visible`-ready. (Tested via the shim in `tests/theme/toggle/index.ts`.)

### 2.5 Phase 4 — Content Model (data-driven)

- **Project interface** — present: [`src/types/project.ts`](src/types/project.ts) `interface Project` + `CardLink = "live" | "repo" | "none"` union; optional fields via `?`.
- **projects.json** — present: [`src/data/projects.json`](src/data/projects.json), `{ "projects": Project[] }`, 2 placeholders (`agentic-portfolio`, `some-example`), relative screenshot paths.
- **JSON-vs-Type validation** — present: [`tests/data/projects.spec.ts`](tests/data/projects.spec.ts) runtime validation of every record against the contract.
- **Screenshot assets** — present: `assets/screensshots/agentic-portfolio.png`, `some-example.png` (valid 640×360 16:9).
- **`screenshots[0]` on top + `resolveCardData` mapping** — present & tested in [`tests/featured/featured.spec.ts`](tests/featured/featured.spec.ts) via `extractCardData`.

### 2.6 Phase 5 — Render Layer & Components

- **Render core & data wiring** — present: all five components mount into stubs; Featured is data-driven via `import(".../projects.json")` + `extractCardData`. Link resolution lives in render code.
- **Hero** — present: name `Jon`, subtitle `Web Developer (AI-Native)`, CTAs `View Work` → `#featured` + `Resume` → placeholder PDF.
- **About** — present: `--text-lead` intro.
- **Skills** — present: mono badges (static v1 list).
- **Featured** — present: CSS Grid cards, `screenshots[0]`, desc, tech badges, tested link fallback.
- **Contact (markup + form states)** — present: Name/Email/Subject/Message fields; form root carries `is-loading`/`is-success`/`is-error`; stacked labels + 2-col desktop grid.
- **Sticky Nav + Scroll-Spy** — present: `--border-default` bottom, `is-active` scroll-spy (`getHeaderBand()` ~50px, `computeActive`), Resume nav item, `scroll-behavior: smooth`.
- **Accessibility + Responsive** — present (mobile-first base in `main.css`; skip-link; landmark roles; heading hierarchy; alt text; reduced-motion hooks).
- **Deferred as spec'd**: scroll-reveal (`// TODO v2`), hero fade/translateY.

### 2.7 Phase 6 — Contact Form & Workers API

- **Form Validation Suite** — present & real (see §2.2).
- **Contact Form Client + State Mapper** — present: [`src/form/form-client.ts`](src/form/form-client.ts) `mapWorkerResponse` `switch` (`success` → success, `default:` → error), `applyState`, `submitContact`.
- **Cloudflare Workers Endpoint (`form.ts`)** — **partial**: [`workers/form.ts`](workers/form.ts) exists, returns the `200 / success` contract shape, but `handleContact` is a **stub** (does not actually parse/validate the body or generate a `subject`); `fetch` dispatches non-POST → 405, POST → stubbed `handleContact`.
- **Worker Config** — present: `wrangler.toml` (buildable/editable, not protected).
- **Email-Gateway Stub** — present: `[secrets]` slot deferred; `wrangler.toml` documents `EMAIL_DESTINATION` etc.

### 2.8 CI / Quality Layer (present)

`tsc --noEmit`, ESLint, Prettier, Vitest all wired in CI. Code-standards compliance: `verbatimModuleSyntax`, `as const`, string-literal unions, one default export, `data-*` trust rules, `src/` linted.

---

## 3. Which Spec Details Are Missing / Deferred

**A. Theme layer — the spec's single biggest gap vs. built state (Phase 3).**

- `getSelectedTheme()` (`src/theme/selection.ts`) → returns `smoke`; **real system `prefers-color-scheme` detection absent**.
- `getInitialTheme()` → returns `smoke`; **`localStorage` read/persist absent** (only the nav toggle persists; it is not yet exercised by a real unit test).
- `getFowtTheme()` / `applyInitialTheme()` (`src/theme/fowt.ts`) → **smoke**; **no FOWT inline script**; `index.html` FOWT area is a comment only (R5 not actually enforced in the built artifact).
- `toggleTheme()` (`src/theme/toggle.ts`) → **empty** (`export function toggleTheme(): void {}`).
- Consequence: **the `tests/theme/` suite passes while the system it is supposed to guard is a stub** — the "test as the rail" invariant is nominal, not real.
- `src/index.css` (`--primary`/`--success`/… hex tokens) exists but **is never imported** (`grep` finds no `index.css` import), so those tokens are dead.

**B. CI green-gate — `vite build` not run** (invariant "build is always green" is weaker than spec'd). Also: `lint` includes `dist/` artifacts → `src/index.css` dead tokens not caught; lockfile `package-lock.json` not committed → re-install not reproducible → lockfile integrity risk.

**C. Content = placeholder (spec'd)** — `projects.json` 2 placeholder projects; real content + screenshots deferred to Phase 5; PDF resume path `assets/resume/Jon-Paper.pdf` is a placeholder stub (`Resume` nav + Hero CTA point at it). Hero/About/Skills/nav copy is static markup (spec'd as v1; may be promoted to `Project` later).

**D. SEO `lastmod`** — static ISO date in [`sitemap.xml`](public/sitemap.xml), not updated at deploy.

**E. `context/` spec sync** — [`context/ai-workflow.md`](context/ai-workflow.md) is the current name (spec spells it `ai-workflow-context.md`); theme docs assume logic that isn't built; `progress-tracker` says Phase 6 complete while the theme layer is not.

---

## 4. PR Checks & `main` Branch Protection

**PR checks (CI):** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — `on: { push: [main], pull_request: }`. Every PR / `main` push runs the `build` job (`ubuntu-latest`, Node 20, `npm ci`) executing in order:
1. `npx tsc --noEmit` (typecheck)
2. `npx eslint src/ tests/` (lint)
3. `npx prettier --check . --fix` (format)
4. `npx vitest run` (test suite)

**`main` branch protection:** The repo uses `main` as default (see `.git/config`: `merge = refs/heads/main`, `vscode-merge-base = origin/main`), but **no branch-protection rules are configured on `main`** (`default_branch` not set in config; no `required_status_checks` / `enforce_admins` / required reviews). This **matches** the spec note in [`roadmap/high-level-roadmap.md`](roadmap/high-level-roadmap.md §7):

> "GitHub blocks contributers from reviewing their own PRs when branch protection is enabled. Because this is a solo project with no other contributors, this means branch protection prevents merging due to the inability to review the PR. For this reason, **branch protection has been manually removed, and will not be restored.**"

**Net effect on the merge flow:** with no required CI status checks and no required review, a green CI is **advisory, not enforced** — the single author can merge to `main` without waiting for CI to pass (R2 "green CI is a merge gate" is a *process* invariant, not a *mechanically* enforced one). The `deploy.yml` auto-deploys on every `main` push.

---

## 5. Concerns

### 5.1 CI green-gate is weaker than the spec requires
- **`vite build` is absent** from CI → the actual bundle that ships to Cloudflare Pages is never type-checked/verified by the pipeline. The spec's R2 ("build is always green") and Phase 7 "make the project deterministically green" are partially served; recommend adding a `vite build` step.
- **`lint` lints `dist/`** (and `src/index.css` dead tokens) → `dist/` build output should be excluded via `.eslintignore`; `index.css` is not imported anywhere (grep confirms) — dead file or an intended-but-unwired stylesheet.
- **`package-lock.json` not committed** → CI `npm ci` on a clean checkout may not be reproducible; lockfile integrity / re-install determinism at risk (spec R6 determinism).
- **No required CI status check on `main`** → green CI is advisory, not a mechanical merge gate. The spec intentionally removed branch protection for the solo-review reason, but that also means a red CI *can* reach `main`. Consider a `required_status_checks` on `main` (CI green gate without requiring a human reviewer), which preserves the "solo author can merge" intent while re-imposing the build gate.

### 5.2 The theme layer is spec'd but not built — and tests pass against a stub
- `selection.ts`, `toggle.ts`, `fowt.ts` are **stubs**; `getSelectedTheme`/`getInitialTheme`/`getFowtTheme` return `smoke`. The `tests/theme/` suite passes against the `src/theme/selection.ts` shim, so **the test-suite green status does not reflect a real, working theme system** — a latent gap behind a passing green bar.
- **No FOWT inline script** — `index.html` FOWT region is a comment. In practice the nav toggle's `bindInitialTheme()` runs on load, but R5 ("no flash before first paint") is not enforced by the shipped `<head>` script the spec calls for.
- Recommendation: implement real `getSelectedTheme` (system `prefers-color-scheme`) + `getInitialTheme` (`localStorage` → system fallback) + FOWT script, and **move the `tests/theme/` assertions off the shim to the real `src/theme/`** so green = working.

### 5.3 Content = placeholder is real, not a stub
- `projects.json` has 2 placeholder projects; PDF resume path `assets/resume/Jon-Paper.pdf` is a placeholder (`Resume` nav + Hero CTA point at it). Hero/About/Skills/nav copy is static (spec'd v1, possibly promoted later). This is expected per the roadmap but worth flagging: the site renders structurally; real content/asset drop is the remaining substantive work.

### 5.4 `context/` spec sync has drifted
- Theme docs assume logic that isn't built; `context/ai-workflow.md` naming drift; `progress-tracker` "Phase 6 complete" vs. theme-stubs. Per the workflow's own "keep docs synced" rule, `progress-tracker.md` / `context/` should reflect the theme stubs to avoid the next agent assuming a working theme system.

### 5.5 Minor / housekeeping
- `src/index.css` dead (unwired) file; consider deleting or wiring it.
- `wrangler.toml` advisory (per tracker): `wrangler deploy --dry-run` notes newer version; `[secrets]` vs `[vars]` placement not finalized — non-blocking.
- `[pages]` `out_dir = "dist"` — consistent with `vite.config.ts` `base: "./"` and the Live Server fix in the tracker.

---

## 6. Appendix — File-by-File Map

**Spec files (read for this report):**
`roadmap/high-level-roadmap.md`, `context/{project-overview,architecture,ui-context,code-standards,ai-workflow,progress-tracker}.md`, `docs/version-control.md`, `docs/version-control.md`, `docs/version-control.md`.

**Built source (present):**
- [`index.html`](index.html), [`src/main.ts`](src/main.ts), [`src/index.ts`](src/index.ts)
- [`src/types/project.ts`](src/types/project.ts), [`src/data/projects.json`](src/data/projects.json)
- `src/components/{hero,about,skills,featured,navigation,contact}/` (`.ts` + `.css`)
- `src/theme/{index,selection,toggle,fowt}.ts` — **STUBS**
- `src/form/{validation,form-client}.ts`
- `src/utils/{link-resolution,hsl-shade-math,index}.ts`
- `src/styles/_tokens.css`, `src/styles/main.css`, `src/index.css` (unwired)
- [`wrangler.toml`](wrangler.toml), `public/{sitemap.xml,robots.txt}`, `assets/screenshots/` (2 PNGs), `workers/form.ts` (200 stub)
- `.github/workflows/{ci,deploy}.yml`, `package.json`, `vite.config.ts`, `tsconfig.json`, `vitest.config.ts`

**Tests (12 `.spec.ts` per tracker):**
`tests/smoke.spec.ts`, `tests/{data,theme,featured,form,hsl-shade-math,link-resolution,fowt}/`, `tests/contact/*.spec.ts`.

**Roadmap phase sections read:** `roadmap/phase-0/{section-1,section-3,section-4,section-5,section-6}.md`.

---

## 7. Suggested Next Actions (for the next agent)

1. **Implement the theme layer**: real `getSelectedTheme` (system), `getInitialTheme` (`localStorage`→fallback), FOWT inline script in `index.html`; move `tests/theme/` off the shim to the real `src/theme/`.
2. **Add `vite build` to CI** (`.github/workflows/ci.yml`) so the shipped bundle is verified.
3. **Exclude `dist/` from ESLint** (`.eslintignore`) so the gate is clean end-to-end.
4. **Commit `package-lock.json`** for reproducible installs.
5. **Decide on `main` required CI status check** (re-impose the build gate mechanically without re-introducing the solo-review problem).
6. **Drop in real content** (placeholder projects/screens → real; PDF resume) — Phase 5/8 substantive work.

---

_Report written 2026-12-23 UTC. `context/progress-tracker.md` not modified._
