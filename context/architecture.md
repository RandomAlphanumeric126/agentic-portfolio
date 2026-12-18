# Architecture Context

## Stack

| Layer          | Technology                              | Role                                                     |
| -------------- | --------------------------------------- | -------------------------------------------------------- |
| Build          | Vite                                    | Compiles `main.ts` entry into a static bundle for Pages  |
| Structure      | Semantic HTML                           | Document tree, SEO anchors, a11y landmarks               |
| Presentation   | CSS (HSL token math)                    | Theming, responsive layout, motion, contrast             |
| Behavior       | Vanilla TypeScript (no framework)       | Render layer, theme, contact form logic                  |
| Content store  | JSON + type-checked `Project` interface | Source of truth for all project content (R1)             |
| Typecheck      | `tsc --noEmit`                          | Compile-time safety gate                                 |
| Lint / Format  | ESLint + Prettier                       | Consistency + style rules                                |
| Tests          | Vitest                                  | Unit tests for render + form logic                       |
| CI             | GitHub Actions                          | Green build gate on every push (R2)                      |
| Hosting        | Cloudflare Pages                        | Auto-deploys static assets on every push                 |
| API            | Cloudflare Workers                      | Authless contact-form endpoint, routed at `/api/contact` |
| Access control | GitHub repo                             | Content edits = pull requests; no runtime auth           |

## System Boundaries

- `context/` — the spec directory: `architecture.md`, `code-standards.md`, `ui-context.md`, `project-overview.md`, `progress-tracker.md`, `ai-workflow-context.md`. The source of truth for _what_ to build.
- `index.html` — Vite entry HTML at the project root.
- `vite.config.ts` — Vite configuration (minimal; entry + output).
- `src/data/` — `projects.json`; the content source of truth (type-checked via `Project`).
- `src/types/` — `Project` interface and shared types.
- `src/components/` — one folder per section; each is self-contained (`Component.ts` + `Component.css`), co-located. Hero / About / Skills / Featured / Contact.
- `src/theme/` — system detection, `localStorage` persistence, FOWT fix (dedicated).
- `src/form/` — validation + Workers client for `/api/contact` (dedicated).
- `src/utils/` — pure, tested helpers (link resolution, HSL shade math, form validation, theme selection).
- `src/styles/` — HSL token math and light/dark layers.
- `public/` — Static SEO files: `sitemap.xml`, `robots.txt`.
- `workers/` — Cloudflare Workers form endpoint (`form.ts`), configured by `wrangler.toml`.
- `tests/` — Vitest suites (root; grouped under `tests/<component>/<name>.spec.ts`).
- `wrangler.toml` — Worker config: name, entry, routes, env vars.

## Storage Model

- **JSON (`src/data/projects.json`)**: content metadata — id, title, screenshots, brief description, tech stack, live URL, repo URL. The single source of truth; rendered, not hand-edited.
- **File storage (`assets/`)**: media artifacts — project screenshots (16:9 PNG) and the resume PDF. Served as Vite static assets.
- **`localStorage`**: persisted theme preference (light/dark) on the client.
- **`dist/` (build output)**: Vite's static bundle and the Worker's compiled output; deployed to Cloudflare Pages / Workers.
- **Database**: _none in v1._ The form is ephemeral + email; submissions are validated and returned, not stored.

> **Toolchain (deferred).** Version-pinned configs (`tsconfig`, `eslint`, `prettier`, `vitest`) and `package.json` scripts are intentionally _not_ fixed yet; a dedicated build-phase in the roadmap finalizes them. The quality gate (CI green) stands.

## Auth and Access Model

- **Authentication**: _No runtime auth._ There is no user system, session, or dashboard.
- **Access control**: the GitHub repository is the access layer. The author edits content in source and ships via pull request; merging a green CI builds and deploys.
- **Ownership**: a single developer-author owns the content; the repo (collaborators + PRs) is the only mechanism for change.
- **API access**: the `/api/contact` Worker is public and stateless — it validates and emails inbound submissions, storing nothing.

> The Cloudflare Workers form endpoint and its `wrangler.toml` config are **authored by us** and are buildable/editable as a feature — they are _not_ protected.

## Invariants

1. **R1 — Content is data-driven (the _what_).** All project content renders from the JSON `Project` model via the render layer; projects are never written directly into markup. _(See "Content Model" for scope.)_
2. **R2 — The build is always green.** No merge to `main` without a green GitHub Actions CI pipeline (`tsc --noEmit`, ESLint, Prettier, Vitest). Green CI is a merge gate.
3. **R3 — Mobile-first + accessible.** Style mobile first, then scale up with breakpoints. All interactive elements are keyboard-navigable with visible focus states.
4. **R4 — Single source of truth.** No duplicate data stores; the JSON `Project` model (type-checked) is the authority for all content.
5. **R5 — No flash before first paint (FOWT).** The theme class is applied before the first render, so light/dark never blinks on load.
6. **R6 — Content renders, it is not authored in markup (the _where_).** The render layer (`src/components/`) is the only place that may touch project data; sections emit structure, they never hard-code content.

## Content Model

> Canonical reference for R1, R4, R6.

- **Scope (v1):** project content (screenshots, links, badges, description) is data-driven. Hero / About / Skills / nav copy is **static markup for v1**; it may be promoted to the data model later, once the shape is proven.
- **Rule:** every project renders from `projects.json` via `src/components/`; no project content is hand-written in markup.
- **Link resolution:** `liveUrl ?? repoUrl ?? fallback`, expressed in render logic, never hard-coded.
