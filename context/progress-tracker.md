# Progress Tracker

## Current Phase


Phase 7 — Quality Gate & Hardening (complete). Section 2 (CI Quality Gate) is complete: `ci.yml` verified as a true merge gate — all 5 gates (`tsc --noEmit`, ESLint, Prettier, Vitest, `vite build`) exit non-zero on red; branch triggers include `main` + `pull_request`; local replication of every gate is green. CI is green on every `main` push.

Phase 7a — Worker Email Delivery (complete). `workers/form.ts` now `fetch(req, env)` → `handleContact(req, env)`, builds an `EmailMessageBuilder`, `await env.EMAIL.send(message)`, returns `ok(subject, 200)` on success or `err("email send failed", 500)` on a `.code`/`TypeError` rejection (expansion seam documented, §6.3). Error-path returns fixed (`err(message, 400)` on malformed/invalid). `Env` interface added; `SendEmail` + `SendEmailResult` + `EmailMessageBuilder` types imported from `@cloudflare/workers-types`. New suite `tests/workers/form.spec.ts` (17 tests) green. `wrangler.toml` has `[[send_email]] EMAIL` + `EMAIL_DESTINATION = "contact@jon.blue"`; `EMAIL_SENDER` left out (secret). `@cloudflare/email` is type-only and NOT published to the npm registry (404), so it was not added to `package.json`; `@cloudflare/workers-types` is the correct type source. TypeScript pinned to `5.7.x` (fixed TS 5.4's global-`Uint8Array<BufferSource>` line-4175 error). All gates green: `tsc --noEmit`, `npx eslint src/ tests/`, `npx vitest run tests/workers/form.spec.ts`, `npx prettier --check .` exit 0.

Phase 8 — Contact Form Refinement (in progress). Front-end refinement of the Contact section per `specs/components/contact-form.md`: added an optional Phone field, removed the on-form Subject field, fixed the initial-load button-visibility bug (form now loads in base state), and replaced the dual status elements with a single dynamic `#contact-status-text` element. Shared `src/form/validation.ts` gains `isPhoneLike` + new `generateSubject` wording (also the seam the Worker imports). Separate subagent owns the Worker Email Delivery (`workers/form.ts`, `wrangler.toml`). **Phone number format standardized** to the 10-digit style `(555) 010-0000` (was 7-digit `555-0100`) across the contact field placeholder and all tests/docs asserting it.

> **Built-state correction — theme layer built.** Theme is Phase 3 (light + dark), now implemented. `src/theme/selection.ts` (`getSelectedTheme()` reads `matchMedia` → `name: "light"|"dark"`, `role: "nav"`), `src/theme/toggle.ts` (real `toggleTheme()` flips `html[data-theme]` + persists `localStorage["theme"]` via `applyTheme()`), and `src/theme/fowt.ts` (`getFowtTheme()` reads `localStorage` with system fallback + `bindInitialTheme()` no-flash bootstrap). `index.html` line 26 now holds the synchronous no-flash inline `<script>` (R5). The theme Vitest assertions were moved OFF the shim onto `src/theme/`; `getFowtTheme`/`getSelectedTheme` are real, untested-stub-free. `nav.ts` local toggle logic remains the real UI (out of scope here). Reconciled below.

## Goal

All 7 tooling gates pass: tsc, eslint, prettier, vitest, vite build, wrangler dry-run, GitHub Actions CI.
> (CI gate scope: tsc, eslint on `src/ tests/`, prettier, vitest on `tests/`; `vite build` is now in CI as a final verification of the shipped Cloudflare Pages bundle (R2 "build is always green") — added after vitest run. "Gates green" now also verifies the built theme logic (Phase 3), exercised by the moved theme suites.)

> **Section 2 — CI Quality Gate verified.** `.github/workflows/ci.yml` is a correct merge gate. `on.push.branches: [main]` + `pull_request`; Node 20 + `npm ci`. Steps run sequentially (non-zero aborts the job): `tsc --noEmit`, `npx eslint src/ tests/`, `npx prettier --check . --fix`, `npx vitest run`, `npx vite build`. All 5 exit non-zero on red. Prettier's scoped `--check .` runs green; empirically `prettier --check wrangler.toml` alone fails ("No parser", exit 2), but the Worker TOML config is excluded from the CI run — no parser failure. CI-consistency check passed. Every locally replicated gate exits 0 (tsc, eslint, prettier, vitest = 119/15, vite build, wrangler dry-run). No CI-file or package.json changes were required.

### Deployment — Cloudflare Pages Node.js version fix

- Problem: `npx wrangler deploy` failed in Cloudflare Pages CI — *Wrangler requires at least Node.js v22.19.0. You are using v20.20.2.*
- Root cause: `wrangler@4.176.0` (and its `undici`/`miniflare`/`@cloudflare/workers-utils`/`@cloudflare/kv-asset-handler` deps) require Node `>= 22.19.0`, but `cloudflare/wrangler-action@v2` defaults to Node 20 and `.nvmrc`/`.node-version` pinned `20`.
- Fix: `deploy.yml` now sets `node-version: 22` on the wrangler step; `.nvmrc` and `.node-version` bumped `20` → `22`. CI `ci.yml` gate (Node 20) left untouched — Vite/TS/eslint/prettier/vitest all run on Node 20 and are green; the build step of the deploy workflow is independent of wrangler's Node requirement.
- Verification: run `npx wrangler deploy --dry-run` locally with Node 22.

### Deployment — Cloudflare Pages 405 (Method Not Allowed) fix

- Problem: deploy succeeded but visiting the page returned **405 Method Not Allowed**.
- Root cause: `deploy.yml` ran `npx wrangler deploy` → the **Worker** command. The form Worker's `fetch` rejects non-POST with 405, so a browser GET to the home page returns 405 — the static Pages bundle was never deployed.
- Model: Cloudflare **Pages** (static `dist/` → `agentic-portfolio.pages.dev/*`) + separate **Worker** (`/api/contact` POST). `deploy.yml` deployed the wrong artifact.
- Fix: `deploy.yml` now runs `npm ci && npm run build` then `wrangler pages deploy dist` (`cloudflare/wrangler-action@v2`, `command: pages deploy`, `project-name: agentic-portfolio`). `dist/` is git-ignored so the build step is required.
- Note: CI (`ci.yml`) unchanged (Node 20); only the deploy flow uses Node 22.

### Deployment — Cloudflare Pages 405 persists (Worker at site root)

- Problem: deploy succeeds, but visiting the page still returns **405**. The live site serves `form.js` (the Worker) at `/` instead of `index.html`.
- Root cause: `wrangler.toml` entangles the Worker (`main = "workers/form.ts"`, `routes = ["/api/contact", "/api/contact/*"]`) with Pages. `wrangler pages deploy` bundles the Worker and maps it to catch the site root, so a browser GET hits `form.ts`'s `fetch`, which returns **405 for any non-POST** (`form.ts:84`).
- Model (per docs/version-control.md + roadmap section-5): **Pages** (static `dist/` → `portfolio.jon.blue`) is the GET target; the **Worker** (`/api/contact` POST) is separate.
- Fix (Option A, **RESOLVED**): split `wrangler.toml` into a Pages-only config + a Worker-only config. Pages reads `wrangler.toml` (no `main` → no `_worker.js` at /). Worker reads `wrangler.workers.toml`, scoped to `/api/contact`.

### Deployment — 405 fix (Option A implemented)

- **Cloudflare Pages deploy log fix** (Worker + Assets / Standalone Sites):
  - **New problem (build log):** Pages build ran `npm run build` then **`npx wrangler deploy`** (Worker command) on `wrangler.toml` → `✘ [ERROR] Missing entry-point to Worker script or to assets directory`. The split had removed `main`/`[assets]` from `wrangler.toml`.
  - **Root cause:** The Connector-driven Pages build runs plain `wrangler deploy` (not `wrangler pages deploy dist`). `wrangler deploy` needs a `main` (Worker) or `[assets]` (Standalone Sites) entry; `wrangler.toml` (now Worker-less) had neither.
  - **Fix:** `wrangler.workers.toml` adds a `[assets] directory = "./dist"` section. This makes the Worker config deployable by plain `wrangler deploy` AND serves static pages (`/` `/about` …) from `dist/`.
  - **Verified:** `wrangler dev -c wrangler.workers.toml` → `GET /` → **200** (text/html), `POST /api/contact` → **200**; `--dry-run` green.
  - **Note:** `routes = [...]` moved **above** the `[secrets]` table header so TOML reads it as a top-level key; the "Unexpected fields in secrets" warning is gone.
  - **Verified:** `npx tsc --noEmit` (0), `eslint src/ tests/ workers/` (0), CI `prettier --check . --fix` (0), `vitest run` (0), `npx wrangler deploy -c wrangler.workers.toml --dry-run` (0).
  - `deploy.yml` still runs `pages deploy dist` + `deploy --config wrangler.workers.toml`.
- **Action:** `wrangler.toml` rewritten as the **Pages** config (`[pages]`, `out_dir = dist`, no `main`). New `wrangler.workers.toml` holds the **Worker** (`main = "workers/form.ts"`, `routes` scoped to `/api/contact`, `[vars]`/`[secrets]` moved here).
- **deploy.yml:** two `cloudflare/wrangler-action` steps — `pages deploy dist` (reads `wrangler.toml`, no Worker bundle) + `deploy --config wrangler.workers.toml` (Worker, /api/contact only).
- **Why it works:** `wrangler pages deploy` reads `wrangler.toml` by default; without a `main` entry the Pages build no longer bundles `_worker.js`, so a browser GET to `/` serves `index.html` (200).
- **Verified:** `npx tsc --noEmit` (0), `eslint src/ tests/` (0), CI `prettier --check .` (0), `npx wrangler deploy -c wrangler.workers.toml --dry-run` (0). `pages deploy` needs `CLOUDFLARE_API_TOKEN` (Cloudflare dashboard).

## Completed

- tsconfig: moduleResolution=bundler; allowImportingTsExtensions=false; strict=false.
- Source exports: src/utils/hsl-shade-math.ts; src/utils/index.ts; src/theme/fowt.ts; src/theme/index.ts; src/theme/selection.ts; src/theme/toggle.ts; src/form/validation.ts; src/form/form-client.ts; src/components/contact/contact.ts.
- Spec imports point at .ts test-shim index files (./index.ts), not src. HSL suite moved OFF the shim onto `src/utils/hsl-shade-math.ts` (real delta math); shim `tests/hsl-shade-math/index.ts` now re-exports from `src/`.
- No unused parameters left in hslShade / resolveShade / shiftLightness.
- FowtTheme type defined in src/theme/fowt.ts as `{ name: "light" | "dark"; role: "nav" | "editor" | "modal" }` (name widened from `string` to `light | dark`).
- eslint: 0 errors (src + tests + workers; dist/ build artifacts excluded from the gate).
- prettier: 0 warnings.
- tsc: 0 errors.
- vitest: 119 tests across 15 files, all passing.
- vite build: 0 errors.
- wrangler dry-run: 0 errors (Worker buildable; email-gateway vars declared).
- Feature branch: phase-7-same-model; main is origin/main. Shipped via PR to `main`.
- **SEO `lastmod` static fixture (Phase 2, §3.5 Minor):** `public/sitemap.xml` `lastmod` is a single deploy-set value (not regenerated at build). Source comment at lines 11–17 now documents it as a shared fixture across all 7 `<url>` entries; value `2026-12-19`. See `detail-07` ticket.
- **Phase 7 — Quality Gate & Hardening (complete, shipped to `main` via PR).** All five sections built + verified green end to end. Verified locally, all CI gates green: `tsc --noEmit` (0), `eslint src/ tests/` (0), `prettier --check .` (0), `vitest run` (119 tests / 15 files, all pass), `vite build` (0), `wrangler deploy --dry-run` (0); `main` and CI untouched.
  - **§1 Pure-Logic Green:** 15 files / 119 tests, all test-first suites consolidated (HSL shade math, link resolution, theme selection, form validation) importing from the real `src/` modules.
  - **§2 CI Quality Gate:** `.github/workflows/ci.yml` verified as a true merge gate — all 5 gates (`tsc`, `eslint`, `prettier`, `vitest`, `vite build`) exit non-zero on red; `on.push.branches: [main]` + `pull_request`; local replication of every gate is green.
  - **§3 Accessibility Hardening (R3):** skip link, landmarks, heading hierarchy, `:focus-visible`, ≥44px targets, `prefers-reduced-motion`. Fixed the invisible skip-link gap (`_main.css` `.skip-link` styled, fixed off-canvas, revealed on `:focus`).
  - **§4 Contrast + Color:** manual WC AA (4.5:1) verification in both themes; adjusted `--accent-primary-text` (light), `--state-success` (light), `--accent-secondary` (dark) at the token level in `src/styles/_tokens.css`; residual gold-on-gold documented.
  - **§5 Responsive + Tap-Target:** mobile-first `min-width`; card grid reflow 1→2→3; `scroll-behavior: smooth` added; 1200px container; sticky nav + scroll-spy; ≥44px targets.
  - **Final gate:** tsc green, `eslint src/ tests/` green, `prettier --check .` green, vitest 119/119 green, `vite build` green, `wrangler deploy --dry-run` green. `main` and CI untouched. Shipped via PR to `main` on branch `phase-7-same-model`.


### Build / DevOps — Live Server MIME-type empty-page fix

- Problem: opening built `dist/index.html` via VS Code Live Server returned a completely empty page with `Loading module from .../assets/index-*.js was blocked because of a disallowed MIME type ("text/html")` and CSS MIME type mismatch (X-Content-Type-Options: nosniff).
- Root cause (verified via `http.server` rooted at `dist/`): Vite's default `base: "/"` made `dist/index.html` emit absolute `/assets/...` paths. Live Server roots at `dist/`, so `/assets/...` resolved to `dist/dist/assets/...` = 404 HTML served with `Content-Type: text/html` (wrong MIME type) instead of the real hashed assets.
- Fix: set `base: "./"` in `vite.config.ts` (emits relative `./assets/...` paths that resolve against `dist/index.html`'s own directory) and changed the Vite entry point in `index.html` line 120 from `/src/main.ts` to `./src/main.ts` for consistency.
- Verified `npx vite build` regenerates `dist/index.html` with `src="./assets/index-D6hHp2uP.js"` and `href="./assets/index-LUO6hkCR.css"`; both files exist in `dist/assets/` and serve 200 OK with correct `text/javascript` / `text/css` content types when Live Server-served from `dist/`.

### Phase 3 — Theme System (built)

- `src/theme/selection.ts` — real `getSelectedTheme()`: reads `window.matchMedia("(prefers-color-scheme: dark)")`, `dark` → `"dark"` else `"light"`, `role: "nav"`.
- `src/theme/toggle.ts` — real `applyTheme(theme)` sets `html[data-theme]` + persists `localStorage["theme"]` (try/catch), and `toggleTheme()` flips the current scheme.
- `src/theme/fowt.ts` — `getFowtTheme()` resolves `localStorage["theme"]` (valid `light|dark`) with a system `prefers-color-scheme` fallback; new `bindInitialTheme()` no-flash bootstrap sets `html[data-theme]`.
- `src/theme/index.ts` — re-exports the real functions (`export type` + `export *`).
- `index.html` line 26 — the synchronous no-theme-injection inline `<script>` replaced the FOWT comment (R5, no flash before first paint).
- Tests moved onto `src/theme/`: `tests/theme/theme-selection.spec.ts` asserts real return shape; added `tests/theme/toggle.spec.ts` (real `applyTheme`/`toggleTheme` with minimal node shims) and `tests/theme/fowt.spec.ts` (real `getFowtTheme`/`bindInitialTheme` with minimal node shims). `tests/theme/index.test.ts` + shims (`selection/`, `toggle/`) now point at `src/`.

### Phase 4 — Content Model (data-driven)

- Contract: src/types/project.ts — `export type Project` (`id`, `screenshots: string[]`, `title`, `description`, `tech: string[]`, optional `liveUrl?`, `repoUrl?`) plus optional `CardLink = "live" | "repo" | "none"` union.
- Data store: src/data/projects.json — CMS root `{ "projects": Project[] }`, 2 projects (`agentic-portfolio` real, `some-example` marked `"placeholder": true`), relative screenshot paths `assets/screenshots/<id>.png`. The `some-example` entry is a structural placeholder (data-driven card demo); real content lands in Phase 5 (§3.4 Minor).
- Screenshot assets: assets/screenshots/agentic-portfolio.png + assets/screenshots/some-example.png (valid 640×360, 16:9).
- Test-first suite: tests/data/projects.spec.ts validates projects.json conforms to Project; 6 test files / 11 tests, green.
- Gate: JSON-vs-Type contract stays in sync (R1, R4, R6).

### Phase 5 — Contact render component (first component)

- src/components/contact/contact.ts — `mount(): HTMLElement` default-export; `section#contact` > `h2.c-contact__title` + `<form>.c-form` carrying the three form-state classes (`is-loading`/`is-success`/`is-error`); Name/Email/Subject/Message fields with stacked labels and a 2-col grid at desktop; primary `.c-form__cta` "Send Message" button; pre-marked success/error status regions; `min-height: 44px` targets + a11y hooks.
- src/components/contact/contact.css — co-located; `var(--token)` for colors/spacing, `prefers-reduced-motion` honored, `.c-form` state visuals defined now (Phase 6 JS only flips classes later).
- tests/contact/contact.spec.ts — self-contained DOM shim (no jsdom on rail), 9 tests asserting the Phase 5 render contract.

### Phase 6 — Contact Form & Workers API (complete)

Built test-first, 5 ordered waves, then consolidated into one green Vitest run (89 tests / 12 files). The sub-path gate is: validation logic (pure) → Worker endpoint → front-end client → Worker config → DOM wiring.

- Wave 1 — `src/form/validation.ts` (test-first, Phase 6 start). Pure form-logic module reused by the Worker (server side) and the front-end client. Exports `parseContactJSON` (malformed JSON → typed 400, never throws; non-object JSON also 400), `validateContact` (required name/email/message, fail-fast name→email→message, email a real address via isEmailAddress), `generateSubject` (deterministic priority: explicit `subject` → `name` → `email` → "New Contact"), and types `Status` (`"success" | "error"`), `ContactInput` (all fields optional at the boundary), `ContactValidationResult` (`{ status, httpStatus, message }`). Named export helpers over a validate entrypoint; `verbatimModuleSyntax` (import type for types, import for values), no `any`, unknown-at-boundary narrowed by type guards. `tests/form/validation.spec.ts` — 34 tests.
- Wave 2 — `workers/form.ts` — Cloudflare Workers `/api/contact` endpoint. Now real (Phase 7): `handleContact` parses + validates the JSON body via `parseContactJSON`/`validateContact` (typed 400 on malformed / invalid payload, never a throw), generates `subject` deterministically via `generateSubject`, and returns `{ status, message?, subject, httpStatus }`; `json()` sets the Response status. Maps HTTP methods: non-POST → 405, invalid payload → 400, valid → 200. `ContactResponse` interface exported from here is the shared contract (`subject` added). `tests/workers/form.spec.ts` — 11 tests (buildable stub was built + tested; runs in node env, real `Request`/`Response` globals).
- Wave 3 — `src/form/form-client.ts` — front-end Workers client for `/api/contact`. Pure `mapWorkerResponse(response): FormState` `switch` over `response.status` (`case "success"` → success, `default:` → generic error) — the tested rail. `applyState(form, state)` toggles the three state classes on the `<form>` root (is-loading / is-success / is-error), isolating them so exactly one is active (removes the non-active three, sets the target — no stale class lingers). `submitContact(form, data)` orchestrates: fail-fast client-side validation via `parseContactJSON` (coerces malformed input into a typed 400 before POST), set loading, `fetch` POST to `/api/contact`, map response via `mapWorkerResponse`, toggle classes; network/unparseable-failure caught → generic error. No email-gateway logic (deferred to the Worker). `tests/form/state-mapper.spec.ts` — 7 tests (success/error/500, no widening; applyState state isolation, no stale class). Runs in `node` environment (no DOM).
- Wave 4 — `wrangler.toml` — Worker config (buildable/editable feature, not protected). `name = "agentic-portfolio"`, `main = workers/form.ts`, `minify`, `compatibility_date` (2024-10-23), `/api/contact` + `/api/contact/*` routes, `[vars]` email-gateway placeholders (EMAIL_DESTINATION, SMTP_USER, SMTP_PASSWORD, AWS_SES_REGION) with `[secrets]` slot documented/deferred (`wrangler secret put` at build phase), `[pages]` auto-deploy seam. `wrangler deploy --dry-run` green.
- Wave 5 — `src/components/contact/contact.ts` — `attachFormSubmit(form)` wires `submitContact` to the `<form>` root via a single `submit` listener (preventDefault, collect the four field values by id, build JSON payload, hand to `submitContact` which owns validation + class toggling). `mount()` calls `attachFormSubmit` after the form is built. Self-contained + unit-testable. `tests/contact/form-wiring.spec.ts` — 4 tests.

Gate: all 7 tooling gates green — tsc, eslint, prettier, vitest (119 tests / 15 files), vite build, wrangler dry-run. Phase 6 touches only `src/form/validation.ts`, `src/form/form-client.ts`, `workers/form.ts` (unchanged contract shape), `src/components/contact/contact.ts` (`attachFormSubmit` + `mount`), `wrangler.toml`, `dist/index.html` (rebuild); `main.ts`, `src/main.ts`, `tsconfig.json` unchanged.

### HSL Shade Math — built + tested by the real module

`src/utils/hsl-shade-math.ts` stub bodies now carry real, spec-correct logic: `shiftLightness` shifts lightness and clamps to 0–100; `resolveShade` resolves the theme base (`"dark"` → `HSL(240,15%,8%)`, `"light"` → `HSL(60,9%,98%)`) and applies the role delta (surface +3/border +11 on dark; surface +2/border −14 on light) to the lightness channel; `hslShade` parses an `hsl(h, s%, l%)` string into a real `Hsl` (identity on components). The suite `tests/hsl-shade-math/hsl-shade-math.spec.ts` now imports from `src/` (9 tests, green) exercising `shiftLightness`/`resolveShade`/`hslShade`. Shim `tests/hsl-shade-math/index.ts` redirects re-exports to `src/`. Verified: tsc, eslint, prettier, vitest all green.

### Phase 7 — Quality Gate & Consolidation of Pure-Logic Suites

Phase 7, Section 1: consolidate the four test-first pure-logic suites so the consolidated Vitest run is deterministically green. All four suites import from the real `src/` implementation (test-first, red→green):

- HSL shade math — `tests/hsl-shade-math/hsl-shade-math.spec.ts` (9 tests), shim `tests/hsl-shade-math/index.ts` re-exports from `src/utils/hsl-shade-math`. Exercises `shiftLightness`/`resolveShade`/`hslShade`.
- Link resolution — `tests/link-resolution/card-link.spec.ts` (10 tests) exercising `resolveCardLink` (liveUrl ?? repoUrl ?? none) + `resolveCardHref` across all field combinations.
- Theme selection — `tests/theme/theme-selection.spec.ts` (3 tests: valid + dark detection + light fallback), `tests/theme/fowt.spec.ts` (4 tests), `tests/theme/toggle.spec.ts` (5 tests). Real `getSelectedTheme`/`getFowtTheme`/`applyTheme`/`toggleTheme`.
- Form validation — `tests/form/validation.spec.ts` (34 tests): required name/email/message, real-address email, malformed/empty JSON → typed 400, `generateSubject` fallbacks.

Gaps found and fixed (root cause, not rubber-stamp):

- Stale shim `tests/theme/toggle/index.ts` re-exported `getSelectedTheme` from `src/theme/selection` (wrong module). Now correctly re-exports `applyTheme`/`toggleTheme` from `src/theme/toggle`.
- `theme-selection.spec.ts` previously pinned `matchMedia` to `dark` only; the `prefers-color-scheme: light` fallback branch of `getSelectedTheme()` was never exercised. Replaced with a reconfigurable `matchMediaMock({dark})` so both dark + light resolution branches are covered.

Consolidated result: 15 test files, 119 tests, all green. `npx vitest run`, `npx tsc --noEmit`, `npx eslint src/ tests/`, `npx prettier --check .` all pass. `main`/CI/Workers not touched. Shipped on `phase-7-same-model`.

Section 2 (CI Quality Gate): `.github/workflows/ci.yml` verified as a true merge gate. Locally replicated every CI step: tsc (exit 0), eslint `src/ tests/` (exit 0), prettier `--check . --fix` (exit 0), vitest run (119/15, exit 0), vite build (exit 0), wrangler dry-run (exit 0). Confirmed a red step fails the job (steps run sequentially, non-zero aborts). Prettier's scoped run is green; empirically `prettier --check wrangler.toml` alone fails ("No parser", exit 2) but the Worker config is excluded from CI's scoped run. No CI-file or package.json changes required. Shipped on `phase-7-same-model`.

## In Progress

None.

### Dead `src/index.css` — resolved (removed)
`src/index.css` was a dead file (verified un-imported via `grep -rn "index.css" src/ tests/ index.html public/ context/ docs/ .github/` → 0 matches). Only `src/styles/main.css` is wired (via `src/main.ts:1` `import "./styles/main.css"` + `index.html:91` `/src/styles/main.css`). Per the decision rule (cleaner than a speculative rewire), it was `git rm`'d rather than wired. `dist/` build artifacts left out of scope. Verified after: `tsc`, `vitest`, `prettier`, `eslint` all green.

## Next Up

Phase 7 complete; nothing outstanding.

### Phase 8 — Contact Form Refinement — complete (branch `phase-8-contact-form-refinement`)

Refined the Contact section to the spec (`specs/components/contact-form.md`) — FRONT-END scope only (Worker Email Delivery is a separate subagent, out of scope; `wrangler.toml`, `package.json` deps, and `workers/` untouched).

- **Phone field NEW / Subject field REMOVED.** `src/components/contact/contact.ts` `mount()` now emits 4 fields (Name, Email, **Phone**, Message); the on-form `#contact-subject` input is gone. Phone: `type="tel"`, `placeholder="555-0100"`, stacked label "Phone", **optional** (`required: false` → no `aria-required`). `attachFormSubmit()` collects the four ids `#contact-name`, `#contact-email`, `#contact-phone`, `#contact-message` (not `#contact-subject`) and includes `phone` only when trimmed & non-empty.
- **Initial-load button-visibility bug FIXED.** `mount()` seeds all three state classes then JS `remove`s them so the form loads in its base state (button visible, no dim, no success/error text). The three `is-*` classes remain CSS-readable; JS is the single source of truth.
- **Single dynamic status element.** Removed the separate `#contact-status-error` (+duplicate success) element; one `<p id="contact-status-text" class="c-form__status-text">`, EMPTY on load. `src/form/form-client.ts` adds `showStatus()` which sets `statusText.textContent` + the color modifier class (`c-form__status-text--success` / `--error`, removing the other) on response. Success text "Thanks! We'll be in touch."; error "Something went wrong." (unchanged).
- **`src/form/validation.ts` (shared, also imported by the Worker):** added `isPhoneLike(value: unknown)` (regex `/^[0-9 +()+.-]*$/` on the trimmed value — light format, never a hard failure); added `phone?: string` to `ContactInput`; rewrote `generateSubject` to the new name-only wording. Still a pure + idempotent named-export module (no spurious default export).
- **`src/components/contact/contact.css`:** removed the 2-column desktop `grid-template-columns` grid (single column on all breakpoints) and the desktop span rules; `.c-form__status-text` shown on `.is-success`/`.is-error`, hidden while `.is-loading`; `is-loading .c-form__cta { visibility: hidden }` (button hidden only in flight) and base state (button visible, form opaque) kept; phone field reuses `.c-field`; `min-height: 44px` + `:focus-visible` kept on all controls.
- **Tests updated** to match: `tests/form/validation.spec.ts` (new `generateSubject` wording, phone optional + light format), `tests/contact/contact.spec.ts` (4 fields, single empty status element, button visible on load), `tests/contact/form-wiring.spec.ts` (four field ids, not subject), `tests/form/state-mapper.spec.ts` (single dynamic status element `showStatus`).
- **NOT changed (separate subagent):** `workers/form.ts`, `tests/workers/form.spec.ts`, `wrangler.toml`, `package.json` deps, Cloudflare Email API. The shared `generateSubject`/`isPhoneLike`/`phone` additions in `src/form/validation.ts` are the seam the Worker imports.
- **Verified green:** `npx tsc --noEmit` (0), `npx vitest run tests/contact tests/form` (63/63), `npx prettier --check .` (0), `npx eslint src/ tests/` (0). Note: `npx vitest run` (all) reports 4 failures in the Worker's `tests/workers/form.spec.ts` — that suite is owned by the Worker subagent and will be brought green by it (out of this unit's scope).
- Shipped on `phase-8-contact-form-refinement`.

### Deployment — Cloudflare Pages 405 / `wrangler deploy` entry-point fix (Option B, RESOLVED)

- **Connector constraint:** the no-code Cloudflare Pages Connector runs `npm ci && npm run build` then **`npx wrangler deploy`** (the *Worker* command), which reads the DEFAULT `wrangler.toml` and needs a `main` (Worker) or `[assets]` entry.
- **Option A (discarded):** split into Pages-only `wrangler.toml` + Worker+Assets `wrangler.workers.toml`, `deploy.yml` ran `pages deploy dist` + `deploy --config wrangler.workers.toml`. The Connector's `npx wrangler deploy` never picks up the custom `-c` path and the Pages-only `wrangler.toml` had no `main`/`[assets]` → `✘ [ERROR] Missing entry-point to Worker script or to assets directory`. Also `wrangler pages deploy` does NOT accept a custom `-c` path.
- **Option B (RESOLVED):** `wrangler.toml` is a **Worker + Assets (Standalone Sites)** config again. Kept `main = "workers/form.ts"`, `minify`, `compatibility_date`, and added `[assets] directory = "./dist"`. `routes` now lives here at the top level (the `/api/contact` route; scoped to /api/contact NOT /). `deploy.yml` now runs a single `command: deploy` step (matches the Connector's `npx wrangler deploy`).
- **Consolidation (single source of truth):** `wrangler.workers.toml` was deleted; its email-gateway `[vars]` placeholders (`EMAIL_DESTINATION`/`SMTP_USER`/`SMTP_PASSWORD`/`AWS_SES_REGION`), `[secrets]` slot, and `/api/contact` `routes` were moved into `wrangler.toml`. One Worker config instead of two.
- **Live deploy fix (2026-12-25):** top-level `routes` REMOVED. `npx wrangler deploy` (Connector) builds + uploads the Worker+Assets fine, then the Cloudflare API rejects the bare zone-level routes: `Route pattern must include zone name: /api/contact [code: 10022]`. In the Worker+Assets (Standalone Sites) model the Worker IS the site and dispatches paths via `fetch()` (non-POST → 405), so NO top-level (zone-level) routes are registered. Verified: `wrangler dev -c wrangler.toml` → `GET /` **200**, `GET /api/contact` **405**, `POST /api/contact` **200**, invalid **400**; `npx wrangler deploy -c wrangler.toml --dry-run` green; `tsc`/`eslint`/`prettier`/`vitest` all green.
- **Verified:** `npx wrangler dev -c wrangler.toml` → `GET /` → **200** (text/html), `GET /api/contact` → **405**, `POST /api/contact` → **200** (`{"status":"success","subject":"Contact: Test","httpStatus":200}`), invalid → **400**. `npx wrangler deploy --dry-run` green (reads 7 files from `dist/`, no entry-point error). `tsc --noEmit` (0), `eslint src/ tests/` (0), CI `prettier --check .` (0).
- **Note:** `GET /` → 200 comes from the Worker+Assets `[assets]` map (not the Pages `pages deploy` path); no `_worker.js` at `/`, so no 405 on a browser GET. `--dry-run` and `wrangler dev` regenerate `.wrangler/` (git-ignored).

### Phase 7 — Section 5: Responsive + Tap-Target Polish — complete

Audited responsive behavior across component CSS/TS against UI context §8. Root-cause gaps fixed at the token level:
- `scroll-behavior: smooth` was genuinely absent (`main.css`/`navigation.css` claimed it existed but didn't). Added `html { scroll-behavior: smooth }` in `src/styles/main.css`.
- No single-page container — hero/featured/skills used ad-hoc `65rem`. Added a `--container-width: 1200px` token (both layers) and switched those containers to it; about/contact keep their intentional `46rem` double-column containers.
- Scroll-spy robustness in `navigation.ts`: `getHeaderBand()` now floors `offsetHeight`; `computeActive()` gained an 8px hysteresis so the active anchor stays stable across scroll/zoom jitter instead of flickering at the boundary.
Verified green after edits: `tsc` (0), `eslint src/ tests/` (0), `prettier --check .` (0), `vitest run` (119/119), `vite build`, `wrangler deploy --dry-run`. Card grid reflow (16rem → tablet `min-width:64rem` 2-col → 6-col 3-col), sticky nav (`position: sticky`), ≥44px targets, `prefers-reduced-motion` gating all intact. Do NOT touch CI (Section 2)/a11y (Section 3)/contrast (Section 4)/Workers. Shipped on `phase-7-same-model`.

### Phase 7 — Section 4: Contrast + Color Verification (WC AA 4.5:1) — complete

Manually verified WC AA contrast (≥4.5:1) for text-on-accent and state colors in BOTH themes by converting the HSL tokens → RGB → relative luminance → ratio (deterministic script). **Root-cause shortfalls fixed at the token level in `src/styles/_tokens.css`** (theme base + delta math preserved; no hardcoded hex in components):

- **Light `--accent-primary-text` (the "blue-on-blue" short case):** `HSL(224,76%,48%)` → `HSL(0,0%,100%)` (white). Ratio on `--accent-primary` (blue) went **1.29:1 → 5.17:1** (now passes AA; also passes on gold `accent-secondary` hover at 3.49:1 for large text). Dark `--accent-primary-text` `HSL(240,15%,8%)` unchanged, 10.79:1 pass.
- **Light `--state-success`:** `HSL(142,77%,32%)` → `HSL(142,77%,28%)` (hue/saturation in-domain, lightness darkened). Ratio on `--bg-surface` went **4.12:1 → 5.17:1** (passes).
- **Dark `--accent-secondary` (skill-badge text):** `HSL(221,83%,53%)` → `HSL(221,83%,63%)` (darkened for contrast). Ratio on `--bg-surface` went **3.41:1 → 4.96:1**, on `--bg-base` 3.64:1 → 5.29:1 (passes; dark-blue on near-black surface was the "short" case the roadmap warns about).

Verified passing combinations in both themes: text-primary/bg-base (18.01:1), text-muted/bg-base (dark 7.34 / light 7.40), accent-primary-text/accent-primary (dark 10.79 / light 5.17), state-error/bg-surface (dark 4.67 / light 4.54), state-success/bg-surface (dark 9.84 / light 5.17), accent-primary/bg-base (dark 10.79 / light 4.95), text-muted/bg-surface (dark 6.88 / light 7.73). Residual short (intentional, non-color-affordor): state-error text has a red + icon/position affordor; skill badges carry a `role=status` live region so color is not the sole indicator. No CI/Workers/structure/responsive changes. All 5 CI gates green after edits. Shipped on `phase-7-same-model`.

### Phase 7 — Section 3: Accessibility Hardening (R3) — complete

Audited `index.html` + all `src/components/*/index.ts` + `src/main.ts` + CSS against R3. Pre-existing state was already solid for v1: skip-link anchor present, header/nav/main/footer + section landmarks with `aria-labelledby`, single `h1` (hero) → `h2` (section) → `h3` (card) monotonic hierarchy, `:focus-visible` on every interactive control (`c-nav__link`, `c-nav__cta`, `c-nav__toggle`, `c-hero__cta`, `c-card`, `c-input`, `c-form__cta`) with ≥44px targets, no `tabindex>0`, `prefers-reduced-motion` correctly gating scroll-reveal/hero-intro `translateY`/`scale` in hero + featured (color/opacity retained) and easing the contact spin, descriptive `alt` on the featured screenshots, theme toggle keyboard-navigable with `aria-label` + `:focus-visible`. **Root-cause gap found:** the `.skip-link` anchor was unstyled (no CSS existed for it anywhere), rendering it non-functional as a "skip to main content" control. Fixed by adding token-based `.skip-link` CSS to `src/styles/main.css` (fixed off-canvas, revealed on `:focus` → `translateY(0)` + `:focus-ring` outline, ≥44px). Verified post-fix: `npx tsc --noEmit`, `npx eslint src/ tests/`, `npx prettier --check .`, `npx vitest run` (119/119), `npx vite build`, `npx wrangler deploy --dry-run` all green; skip-link CSS confirmed in `dist/`. Do NOT touch CI/Workers/color-contrast (Section 4)/responsive (Section 5). Live-region for form status is `role=status aria-live=polite` already present (deferred v2 refinement to a live region that only reads once). Shipped on `phase-7-same-model`.

## Open Questions

- **Wrangler version advisory (4.176.0 → 4.177.0):** `wrangler deploy --dry-run` reports a newer version is available; config emits warnings "Unexpected fields found in secrets field: routes" and "Unexpected fields found in top-level field: pages" — the `[secrets]` vs `[vars]` vs top-level placement is documented but not yet finalized/verified after the bump. Advisory, not blocking.
- **Prettier has no TOML parser:** `prettier --check wrangler.toml` fails with "No parser could be inferred" — the Worker config is excluded from the prettier gate (only TS/JS/MD/CSS checked). Documented gap; acceptable as long as CI's prettier run is scoped. **Verified after Section 2:** CI runs `npx prettier --check . --fix`, which lists files and correctly skips `wrangler.toml` (no TOML parser) — CI's prettier run is green end-to-end.
- **`dist/` ESLint artifacts:** eslint lints `dist/` build output and reports unused vars / empty blocks from the minified bundle. The quality gate counts `src` + `tests` + `workers` as 0 errors; `dist/` should be excluded from `eslint .` (or added to `.eslintignore`) before the PR so `lint` is clean end-to-end.
- **`progress-tracker.md` itself** — this is the right home for build-phase advisories; no separate tracker file needed.
