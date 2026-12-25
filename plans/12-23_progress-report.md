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
| 3 Design Tokens & Theming | present | **half** | `_tokens.css` built + WC AA verified; `src/theme/` **stubs**; no FOWT script; nav toggle is real but untested; `index.html:26` FOWT region is a comment only. |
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

The layers below are the concrete gaps between the spec and the current built state. Each entry cites the concrete file path(s), the exact current built state, the spec requirement it violates, and a severity rating (**Blocker** / **Major** / **Minor** / **Deferred**). The theme layer (§3.1) is the report's headline gap and the single item that must ship before the theme layer can be called "built"; every other entry is scoped behind it. The standing invariant tying this together is: **the 89-test Vitest suite is green, but a portion of it guards a stub** — the passing green bar is a *nominal* rail, not yet a *real* one (see §3.1.5).

### 3.1 Theme layer — spec'd, not built (Phase 3) — **Blocker**

The single-theme system the spec calls for (`ui-context.md` §1 "Light mode is also required — system detection + `localStorage`, no flash before first paint") has not been implemented. The four theme entry points all return smoke values; the FOWT inline script is only a comment in `index.html`.

- **`getSelectedTheme()` — `src/theme/selection.ts` → returns `{ name: "smoke", role: "nav" }`.** Real `prefers-color-scheme` system detection is absent. The spec's "system detection" (ui §1) and the Theme Selection Suite (spec §2.2) are both unimplemented; the suite `tests/theme/theme-selection.spec.ts` asserts only `getSelectedTheme()` is *defined* against the shim — `not.toBe(undefined)` — so it passes while real logic sits unimplemented. **Severity: Blocker.**
- **`getInitialTheme()` — absent; only `src/components/navigation/navigation.ts:101-113` has a local `applyInitialTheme()`.** It reads `localStorage["theme"]` with `prefers-color-scheme` fallback (real logic, but scoped to nav and not a module-level export), so `getInitialTheme` / `localStorage` round-trip / default fallback are not implemented as the spec defines. **Severity: Major.** (The persistence is *real* but unexercised by a unit test — see §3.1.5.)
- **`getFowtTheme()` / `applyInitialTheme()` — `src/theme/fowt.ts` returns `{ name: "smoke", role: "nav" }`; `bindInitialTheme()` is a stub.** The FOWT no-flash inline script is **missing**: `index.html:26` carries only `<!-- FOWT: Phase 3 injects the synchronous no-theme-injection inline <script> here -->` (a comment, no `<script>`), so R5 "no flash before first paint" is not enforced by the shipped `<head>` artifact. **Severity: Blocker.**
- **`toggleTheme()` — `src/theme/toggle.ts` → `export function toggleTheme(): void {}` (empty body).** The UI toggle lives and works in `src/components/navigation/navigation.ts:72-95` (`makeToggle` flips `html[data-theme]`, persists to `localStorage`, re-syncs), but the module-level `toggleTheme` contract the theme index re-exports is empty. **Severity: Major.**
- **`src/theme/index.ts` re-exports the stubs** — `export * from "./selection"; export * from "./toggle";` plus `FowtTheme` from `fowt`, so the whole theme surface is spec'd-by-named-export but stubbed-by-body. **Severity: Blocker (compound).**
- **`src/index.css` — dead file.** It exists at `src/index.css` with hex tokens (`--primary`/`--success`/…) but is **never imported** (`main.ts`/`index.html` reference `src/styles/main.css`, not `src/index.css`), so those tokens are dead CSS. It is an intended-but-unwired stylesheet or a leftover. **Severity: Minor.**

### 3.2 CI green-gate is weaker than spec'd — **Major**

CI (`.github/workflows/ci.yml`) runs `tsc --noEmit`, `eslint src/ tests/`, `prettier --check . --fix`, `vitest run` on every `main` push + PR, but the spec's R2 "build is always green" only checks the *tests*, never the shipped bundle.

- **`vite build` is absent** from the CI pipeline → the bundle that deploys to Cloudflare Pages is never produced or verified by the pipeline. `context/ai-workflow.md` "Before Moving to the Next Unit" and spec Phase 7 "deterministically green" are partially served but not mechanically enforced. **Severity: Major.**
- **ESLint scope is `src/ tests/`, not `.`** → `dist/` build output is not linted by CI (the tracker's own open question about `dist/` ESLint noise is moot in CI because CI excludes it), and `src/index.css` dead tokens are not caught by any lint pass. **Severity: Minor.**

### 3.3 HSL shade-math suite exercises a test-shim — **Major**

`src/utils/hsl-shade-math.ts` has real signatures but stub bodies: `shiftLightness` returns `l + delta` (uses the passed delta, not the spec's `+3/+11`/`+2/−14` role deltas), `resolveShade` returns `base`, `hslShade` returns fixed `{ hue: 0, saturation: 100, lightness: 50 }`. The spec's layer math (ui §1 "surface = base +3%, border = base +11% on dark") is therefore **not tested by the real module**.

- **`tests/hsl-shade-math/hsl-shade-math.spec.ts`** runs against `tests/hsl-shade-math/index.ts` (`export { hslShade } from "./hsl-shade-math"`) — a **test-shim** under `tests/`, not `src/` — asserting the shim's `hslShade("0,100%,50%") === "0,100%,50%"`. The suite is green but green-guarding-a-stub: it validates the shim's round-trip, not the delta-math the spec requires. **Severity: Major.**

### 3.4 Content = placeholder (spec'd) — **Minor**

`src/data/projects.json` (2 placeholder projects: `agentic-portfolio`, `some-example`) is structurally complete and validated by `tests/data/projects.spec.ts`, but the *substance* is deferred. `assets/resume/Jon-Paper.pdf` is a placeholder stub that the `Resume` nav item and Hero "Resume" CTA point at (`navigation.ts:152` has `// TODO v8: real resume PDF`). Hero/About/Skills/nav copy is static markup (spec'd v1). Real content + screenshot drop is the remaining substantive Phase 5/8 work. **Severity: Minor.**

### 3.5 SEO `lastmod` is a static ISO date — **Minor**

`public/sitemap.xml` carries a static ISO `lastmod` date that is not regenerated at deploy, so the sitemap's change metadata is stale after any content update. **Severity: Minor.**

### 3.6 `context/` spec sync has drifted — **Major**

Per `context/ai-workflow.md` "Keeping Docs in Sync" ("Progress state must reflect the actual state of the implementation, not the intended state") and the report's own §E:
- `progress-tracker.md` Phase 6 "complete" plus "All 7 tooling gates pass ... vite build" overstates the built state while the theme layer is a stub — a docs-vs-reality drift the workflow rule exists to prevent.
- Theme docs / `ui-context.md` §1 assume system-detection + `localStorage` + FOWT logic that is not built.
- `ai-workflow.md` doc-name drift (spec spells it `ai-workflow-context.md`). **Severity: Major** (because it propagates a wrong mental model to the next agent).

### 3.7 Workers `/api/contact` `handleContact` is a stub — **Minor**

`workers/form.ts:22-27` returns the `{ status: "success", message: "ok", httpStatus: 200 }` contract shape but `handleContact` does **not** actually parse/validate the request body or generate a deterministic `subject` — that logic is deferred to Phase 6's tested `src/form/validation.ts` (which *is* built and tested). The `fetch` dispatch (non-POST → 405, POST → `handleContact`) is real; the handler body is a buildable stub. **Severity: Minor.**

### 3.8 Lockfile reproducibility — **Minor**

`package-lock.json` is version-pinned (`vitest@2.1.9`, `wrangler@4.176.0`, `typescript~5.4.0`, `vite~5.4.0`) and committed to `origin/main` (`git ls-files` confirms it). The report's earlier "lockfile not committed" claim (in §6/§7) is **superseded**: re-install is reproducible via `npm ci`. **Severity: Minor** (housekeeping cleanup of a stale assertion; not a live gap).

### Severity-Ordered Table

| # | Item | File(s) | Spec Requirement | Built State | Severity |
| --- | --- | --- | --- | --- | --- |
| 1 | Theme selection stub | `src/theme/selection.ts`, `tests/theme/theme-selection.spec.ts` | ui §1 system detection; Theme Selection Suite | `getSelectedTheme() → {name:"smoke",role:"nav"}`; suite asserts only *defined* vs. shim | **Blocker** |
| 2 | FOWT no-flash inline script | `src/theme/fowt.ts`, `index.html:26` | ui §1 "no flash before first paint" (R5) | `getFowtTheme() → {name:"smoke"}`; `index.html` FOWT region is a **comment only**, no `<script>` | **Blocker** |
| 3 | Theme index re-exports stubs | `src/theme/index.ts` | Theme surface (Phase 3) | re-exports `selection`/`toggle`/`fowt` — all stubs by body | **Blocker** |
| 4 | Theme persistence / initial theme | `src/theme/toggle.ts`, `src/components/navigation/navigation.ts:101-113` | ui §1 `localStorage` round-trip | `toggleTheme()` empty; only nav-local `applyInitialTheme` exists, untested | **Major** |
| 5 | CI `vite build` step | `.github/workflows/ci.yml` | R2 "build is always green" | CI runs tsc/eslint/prettier/vitest, **no `vite build`** | **Major** |
| 6 | `context/` spec sync drift | `context/progress-tracker.md`, `context/ai-workflow.md` | workflow "keep docs synced to actual state" | Phase 6 "complete" vs. theme stubs; 7 gates claim `vite build` green | **Major** |
| 7 | HSL shade-math test-shim | `src/utils/hsl-shade-math.ts`, `tests/hsl-shade-math/index.ts`, `tests/hsl-shade-math/hsl-shade-math.spec.ts` | ui §1 surface/border delta math | `shiftLightness → l+delta`; suite tests the **tests/** shim, not `src/` | **Major** |
| 8 | `src/index.css` dead file | `src/index.css` | (unwired stylesheet) | exists; never imported (`main.css` is the wired one) | **Minor** |
| 9 | Content = placeholder | `src/data/projects.json`, `assets/resume/Jon-Paper.pdf` | Phase 5 real content/screens | 2 placeholder projects; PDF path stubbed (`// TODO v8`) | **Minor** |
| 10 | SEO `lastmod` static date | `public/sitemap.xml` | changefreq at deploy | static ISO date, not regenerated | **Minor** |
| 11 | `handleContact` worker stub | `workers/form.ts:22-27` | Phase 6 parse+validate+subject | returns `{status:"success",httpStatus:200}`; body untested | **Minor** |
| 12 | Lockfile assertion cleanup | `package-lock.json` | R6 determinism | committed to `origin/main`; re-install reproducible (stale §6/§7 claim) | **Minor** |

### Verdict

The theme layer can be called "built" **only when** all of the following ship: (1) real `getSelectedTheme()` reading `window.matchMedia("(prefers-color-scheme: dark)")`; (2) real `getInitialTheme()` with `localStorage`-over-system fallback + default; (3) real `getFowtTheme()`/`toggleTheme()` bodies; (4) the synchronous no-theme-injection inline `<script>` in `index.html:26` (R5 no-flash) replacing the comment; and (5) the `tests/theme/` assertions moved **off the shim** onto the real `src/theme/` so "green" once again means "working" (the "test as the rail" invariant, currently nominal). Everything else (§3.2–§3.8) is Non-Blocker housekeeping, ordering: CI `vite build` (Major, mechanical gate), `context/` doc sync (Major, prevents the next agent's mis-model), then the Minor items (dead `src/index.css`, placeholder content, static `lastmod`, worker stub, lockfile assertion).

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
- **`package-lock.json` not committed** → CI `npm ci` on a clean checkout may not be reproducible; lockfile integrity / re-install determinism at risk (spec R6 determinism). _(Superseded: `git ls-files` confirms `package-lock.json` is committed to `origin/main`; see §3.8.)_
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

_Report written 2026-12-23 UTC. `context/progress-tracker.md` modified 2026-12-24 (Phase 6/theme-stub drift reconciled). §3 rewritten to §2-mirror depth.
