# Roadmap — v1 Single-Developer Portfolio

_File: `roadmap-lv1`_

## 1. Purpose

This document is the **implementation plan** for a single-developer portfolio website. It decomposes the project into **Phases** (textbook-style chapters), each described at the section level. It is the bridge between the spec docs and the eventual per-subsection work tickets.

**Source of truth (the docs this roadmap is built from):**

| Doc                      | Role                                                                          |
| ------------------------ | ----------------------------------------------------------------------------- |
| `project-overview.md`    | What is being built (sections, features, v1 scope, success criteria)          |
| `architecture.md`        | Stack, system boundaries, storage model, invariants R1–R6, content model      |
| `code-standards.md`      | How code is written (TS, ESLint/Prettier, Vitest, styling, API, organization) |
| `ui-context.md`          | Design language: tokens, color, type, radius, spacing, motion, components     |
| `ai-workflow-context.md` | Incremental, spec-driven workflow; scoping & split rules; protected files     |
| `progress-tracker.md`    | Continuity state (kept accurate after each unit)                              |

## 2. Operating Model

**Three agent tiers (parameter count → role):**

| Tier             | Size    | Context | Role in this workflow                                                                              |
| ---------------- | ------- | ------- | -------------------------------------------------------------------------------------------------- |
| **Senior Agent** | ~26–35B | 32–128k | Writes the specs (from this roadmap). Reserved for complex, hard-to-verify work.                   |
| **Mid Agent**    | ~10–20B | 32–64k  | Verifies / validates: proof-reads, runs tests, confirms green CI. Scopes subsections into tickets. |
| **Junior Agent** | <10B    | 16–32k  | Executes tickets. Fast, but needs **tight scoping**; succeeds when guard-railed by tests.          |

**Escalation path:** Junior executes a ticket → if it fails, the Mid takes it → if the Mid fails, it escalates to the Senior.

**Test-first / determinism rail:**

- Tests are written **before** the functionality they verify (red → green), so they are an objective gate, not an after-the-fact rubber stamp.
- Pure-logic suites (HSL math, link resolution, theme selection, form validation) are the first suites and stay green as the rail the junior builds against.
- Each phase **starts** by authoring + going green on that phase's dedicated test suite, then implementing.
- Pure CSS / layout / contrast are verified by the CI build + manual review, not unit tests.

**Structure hierarchy:**

```
Phase (chapter)        → one-line thesis
   └─ Section          → brief description
        └─ Subsection  → descriptive unit of work (given as context)
             └─ Tickets → granular, tightly-scoped work items derived from the subsection
                          (count determined by difficulty; scoped for the junior agent)
```

**Scope rule:** scope work by _verifiability_, not file count. A change spanning multiple single-concern files is split into ordered sequential tasks, or escalated to a larger tier.

**v1 = MVP.** Phases are sequenced in **implementation order** to reach a deployable v1.

## 3. Key Decisions & Constraints

| #   | Decision                                          | Why / impact                                                                                                                                                                  |
| --- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Greenfield build**                              | No code exists yet; Phase 0 establishes everything from the toolchain up.                                                                                                     |
| 2   | **Content = placeholder**                         | Real project data, screenshots, resume PDF, author copy arrive later. Phase 4 models placeholders; Phase 5 renders them; a `.placeholder` wireframe CSS class styles empties. |
| 3   | **GitHub repo must be created**                   | It does not exist yet; Phase 0 Section 1 covers creating it + the PR→merge→CI model.                                                                                          |
| 4   | **Cloudflare connection state**                   | `www.jon.blue` already has a GitHub→Cloudflare connector; `portfolio.jon.blue` does **not**. Phase 0 must establish the connector for the new subdomain.                      |
| 5   | **HSL math + SEO content = author-defined (now)** | These are left open for the author/agent to adjust later; the roadmap defines the shape, not the exact values.                                                                |
| 6   | **Determinism across the whole project**          | Every unit of work is guard-railed by a green test suite + green CI.                                                                                                          |

> NOTE: GutHub barrs contributers from reviewing their own PRs when branch protection is enabled. Because this is a solo project with no other contributors, this means branch protection prevents merging due to the inablity to review the PR. For this reason, branch protection has been manually removed, and will not be restored.

## 4. The Roadmap (Phases 0–8)

### Phase 0 — Foundations & Bootstrap

_Thesis: Stand up the local toolchain, repo, Vite + Vitest runner, the `portfolio.jon.blue` connector, and the CI green-gate — the verified, deployable starting line._

| Section                                 | Brief description                                                                                                                                                                                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repository & Version Control**        | Create the dedicated GitHub repo, add a Vite/TS `.gitignore`, set the default branch, and establish the **PR → merge → CI** flow (content edits = pull requests, no runtime auth).                                                     |
| **Toolchain & Build Scaffolding**       | `package.json` + scripts, `tsconfig.json` (strict baseline), `vite.config.ts` (entry + output), folder scaffold (`src/`, `tests/`, `public/`, `workers/`, `context/`). Install + version-pin tooling — _not_ the site shell (Phase 2). |
| **Quality Tooling (ESLint + Prettier)** | ESLint (`eslint:recommended` + `@typescript-eslint/recommended` + `eslint-config-prettier`) + one shared Prettier config — the consistency/formatting authority that keeps the build green.                                            |
| **Test Harness (Vitest)**               | Vitest runner + config, the `tests/<component>/<name>.spec.ts` layout convention, and a smoke test proving the runner works end to end.                                                                                                |
| **Cloudflare Deployment Wiring**        | Connect the new repo to `portfolio.jon.blue` **Pages + Workers** (mirroring the home page's connector), set the Worker route at `/api/contact`, draft a baseline `wrangler.toml`.                                                      |
| **CI Green-Gate (GitHub Actions)**      | Pipeline runs `tsc --noEmit`, ESLint, Prettier, Vitest on every `main` push; green = merge/deploy gate. The pipeline is protected — edited only with a verifiable change.                                                              |

### Phase 1 — Test Foundation & Pure-Logic Suites

_Thesis: Establish the test-first contract and the deterministic pure-logic gates. Only HSL executes in Phase 1; the other three suites are authored test-first at their respective phase starts._

| Section                                                 | Brief description                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test-First Discipline & Contract**                    | Codify red→green TDD, the junior-implements / mid-verifies-against-tests-and-green-CI / senior-escalates model, determinism standards (exact-value + boundary assertions, `as const` for literals), and the `tests/<component>/<name>.spec.ts` layout + naming. Puts Phase 0's runner into practice. |
| **HSL Shade Math Suite (executed in Phase 1)**          | First pure-logic gate, fully red→green in Phase 1: surface/border lightness deltas (dark +3/+11; light +2/−14 — light-surface delta reconciled at drill time), focus-ring `color-mix()` accent scaling, HSL conversions. Independent of content models.                                              |
| **Theme Selection Suite (test-first at Phase 3 start)** | System detection (`prefers-color-scheme`), `localStorage` read/persist, default fallback. Authored + run at the start of the theming phase.                                                                                                                                                          |
| **Link Resolution Suite (test-first at Phase 5 start)** | Card fallback `liveUrl ?? repoUrl ?? none` across all combos (both, live-only, repo-only, neither). Authored + run at the start of the render phase.                                                                                                                                                 |
| **Form Validation Suite (test-first at Phase 6 start)** | Name/email/message required + real-address email validation, malformed-JSON rejection. Authored + run at the start of the form phase.                                                                                                                                                                |

### Phase 2 — Build System & SEO Shell

_Thesis: the static shell + crawlability layer the data-driven render layer later fills._

| Section                                | Brief description                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Semantic HTML Shell (`index.html`)** | Document skeleton: semantic landmarks (header/nav/main/section/footer), the `#app` root the render layer mounts into, accessible region roles + heading hierarchy, Google Fonts `<link>` with `preconnect` + `media="print"` async-load trick, plus a marked slot for Phase 3's FOWT script. Static structure; no authored content. |
| **TypeScript App Entry (`main.ts`)**   | Vite entry point that bootstraps the app — mounts `#app`, stages hooks for theme init / scroll-spy / data wiring (filled in Phase 3/4/5). Single-responsibility, minimal at first.                                                                                                                                                  |
| **SEO: Head Meta + Open Graph**        | Head metadata for indexability + shareability: title, description, viewport, canonical, favicon, plus Open Graph + Twitter Card tags.                                                                                                                                                                                               |
| **SEO: `sitemap.xml` + `robots.txt`**  | Static crawlability files under `public/` — sitemap listing section routes, robots directives. Written once; reviewed at deploy.                                                                                                                                                                                                    |

### Phase 3 — Design Tokens & Theming

_Thesis: the HSL token system + light/dark themes, with a no-flash-before-first-paint fix. Theme Selection Suite is authored test-first at the start._

| Section                                  | Brief description                                                                                                                                                                                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Theme Selection Suite (test-first)**   | Vitest suite authored at Phase 3's start: `prefers-color-scheme` detection, `localStorage` round-trip, default fallback.                                                                                                                                                                |
| **HSL Token System (`_tokens.css`)**     | Single source of truth for theming: HSL color / spacing / radius / shadow / typography tokens. Light (`:root`) + dark (`[data-theme="dark"]`) layers; surface/border via fixed lightness deltas; focus ring via `color-mix()`. Text-on-accent WC AA contrast **verified, not assumed**. |
| **Theme Selection Logic (`src/theme/`)** | Reusable module behind the suite: detect system preference, read/persist to `localStorage`, apply `html[data-theme]`. Single source of truth for the resolved theme.                                                                                                                    |
| **FOWT Fix — No-Flash Script**           | Small synchronous inline `<head>` script that reads `localStorage` (fallback `prefers-color-scheme`) and sets `html[data-theme]` _before first paint_ (Invariant R5). Perf-critical; distinct seam from the tested logic module.                                                        |
| **Theme Toggle (UI)**                    | Sticky-nav control flipping light↔dark, persisting, re-syncing on change; keyboard-navigable, `:focus-visible`, ≥44px target.                                                                                                                                                           |

### Phase 4 — Content Model (data-driven)

_Thesis: define the `Project` data contract, populate `projects.json` with placeholder content, and validate the two stay in sync._

| Section                                     | Brief description                                                                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Project Interface (the data contract)**   | Published `interface Project` — single source of truth for content (R1, R4): `id`, `title`, `screenshots[]` (`[0]` on top), brief description, tech badges, `liveUrl`, `repoUrl`. Optional fields via `?`; small closed sets as string-literal unions. |
| **projects.json (content source of truth)** | Hand-editable "CMS": placeholder metadata. One 16:9 PNG per project at `assets/screenshots/<id>.png`, referenced by relative path, never inlined, never hand-written into markup.                                                                      |
| **JSON-vs-Type Validation**                 | Runtime test + typecheck that `projects.json` conforms to `Project`. Add a field to the interface when added to the data — schema and data never drift.                                                                                                |

### Phase 5 — Render Layer & Components

_Thesis: turn data-driven content into real sections via co-located `Component.ts` + `Component.css`, plus sticky nav, scroll-spy, and cross-cutting a11y/responsive rules. Contact markup + states only; JS/Worker are Phase 6._

| Section                                        | Brief description                                                                                                                                                                                                                                  |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Render Core & Data Wiring (`main.ts`)**      | Consume `projects.json`, mount sections, wire data → DOM. Holds the pure **link resolution** render logic (`liveUrl ?? repoUrl ?? none`) — the first test-first suite runs here.                                                                   |
| **Hero**                                       | Name, title _Web Developer (AI-Native)_, primary CTA ("View Work"), and a **Resume** CTA; fade + `translateY` hero intro motion.                                                                                                                   |
| **About**                                      | Intro / lead-copy section (`--text-lead`). Static markup for v1.                                                                                                                                                                                   |
| **Skills**                                     | Skill tags / badges using mono accents.                                                                                                                                                                                                            |
| **Featured (project cards + link resolution)** | CSS Grid `auto-fill`/`minmax()` — 1 col mobile → 2 tablet → 3 desktop; card shows `screenshots[0]`, brief desc, tech badges, tested link fallback. Fully data-driven. Scroll-reveal deferred.                                                      |
| **Contact (markup + form states)**             | Name/Email/Message fields; form root carries `is-loading`/`is-success`/`is-error` classes (toggled by Phase 6's JS). Stacked labels; 2-col grid (Name\|Email, Subject, Message) at desktop.                                                        |
| **Sticky Nav + Scroll-Spy**                    | Top sticky nav with `--border-default` bottom; `is-active` scroll-spy when a section's top enters the ~50px band; **Resume** nav item (≤2-click reach); `scroll-behavior: smooth`.                                                                 |
| **Accessibility + Responsive (global)**        | Mobile-first base then breakpoint scale-up; ≥44px tap targets; visible `:focus-visible`; descriptive alt text; `prefers-reduced-motion` honored; skip link + landmark roles + heading hierarchy (R3). Cross-cutting; applied/verified per section. |

### Phase 6 — Contact Form & Workers API

_Thesis: add the form's JS/state behavior plus the authless Cloudflare Workers endpoint. Form Validation Suite runs test-first at Phase 6's start._

| Section                                                    | Brief description                                                                                                                                                                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Form Validation Suite (test-first, Phase 6 start)**      | Pure-logic Vitest: `name`/`email`/`message` required, `email` a real address, malformed JSON rejected. Canonical "form validation" gate.                                                                             |
| **Contact Form Client + State Mapper**                     | `src/form/` Workers client: POST to `/api/contact`, show `loading` locally, map response via a `switch` where _anything not `success`_ → generic `error` (`default:`). Toggles `is-loading`/`is-success`/`is-error`. |
| **Cloudflare Workers Endpoint (`form.ts`)**                | Parses + validates JSON body _before_ logic; generates `subject` deterministically; returns `{ status, message?, httpStatus }`; swallows uncaught exceptions into a `500` + error shape.                             |
| **Worker Config (`wrangler.toml` + `/api/contact` route)** | Name, entry, the `/api/contact` route(s), env vars/secrets — buildable/editable feature config (not protected).                                                                                                      |
| **Email-Gateway Stub**                                     | Wires the contract for destination address / SMTP / SES; actual secret wiring **deferred to the build phase**.                                                                                                       |

### Phase 7 — Quality Gate & Hardening

_Thesis: make the project deterministically green (suites + CI), then polish a11y, contrast, and responsive behavior._

| Section                            | Brief description                                                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **All Pure-Logic Suites Green**    | Consolidate every test-first suite (HSL, link resolution, theme, form validation) into one green Vitest run.                                        |
| **CI Quality Gate**                | GitHub Actions green on every `main` push: `tsc --noEmit`, ESLint, `prettier --check`, Vitest. Red = merge blocker (R2).                            |
| **Accessibility Harding**          | Keyboard reaches/activates every control; `:focus-visible`; landmark roles + heading hierarchy; skip link; alt text; `prefers-reduced-motion` (R3). |
| **Contrast + Color Verification**  | Manual WC AA (4.5:1) check of text-on-accent + state colors in _both_ themes; adjust blue-on-blue if short.                                         |
| **Responsive + Tap-Target Polish** | Mobile-first base verified first; ≥44px targets; card grid reflow (1→2→3); sticky nav + scroll-spy per breakpoint; no scroll-jank.                  |

### Phase 8 — Deployment & Handoff

_Thesis: ship v1 live to Pages + Workers, then sync `context/` to the built state so a fresh agent can resume unguided._

| Section                                        | Brief description                                                                                                                        |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Deploy to Cloudflare Pages**                 | Push `dist/` to `portfolio.jon.blue`; confirm auto-deploy on the merged `main` push; verify all sections render from the data model.     |
| **Deploy Cloudflare Workers (`/api/contact`)** | Deploy via `wrangler`; confirm route resolves, returns correct `httpStatus`, and the form flow works end to end against the live Worker. |
| **`context/` Spec Sync**                       | Update `progress-tracker.md`, `architecture.md`, `code-standards.md`, etc. — progress reflects the _actual_ built state.                 |
| **Handoff Notes & Open Questions**             | Thin handoff for the next session: deferred work (email-gateway, SEO content, real assets), known gaps, v2/v3 stretch list.              |

## 5. Drill-Down Convention (deprecated - Agents are instructed to ignore this section)

> Note to the Senior Agent: This section may be better if placed in a different area of the documentation hierarchy.

Once all phases are scoped (complete), the plan drills into the Phases **one section at a time**. The mapping is:

- Each **section** is broken into descriptive **subsections** (units of work).
- Each **subsection** is then **scoped into tickets** — the number of tickets set by the _difficulty of the work inside the subsection_ and by _how tightly they must be scoped for the junior agent_.
- **Flow:** a subsection is handed to a **Mid** agent as context; the Mid decomposes it into tickets; **Junior** agents execute the tickets; the Mid verifies the result against the green test suite + CI.
- The **Senior** writes the specs that drive this whole process.
