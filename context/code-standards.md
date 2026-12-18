# Code Standards

Single-developer portfolio. Establishes how code is written so the build stays green and content stays data-driven.

## 1. General Engineering Principles

- Keep modules small and single-purpose. One file = one concern (one component, one data shape, one util group).
- Content is data; markup is the render layer. Edit content in the JSON `Project` model; never hand-write project data into HTML. _(Invariant R1 — see "Content Model" in `architecture.md` for v1 scope.)_
- The build is always green. No file reaches `main` unless `tsc --noEmit`, ESLint, Prettier, and Vitest all pass. _(Invariant R2.)_
- Mobile-first and accessible by default. Style the base (smallest) layout first, then scale up at breakpoints. Every interactive element is keyboard-reachable and has a visible focus state. _(Invariant R3.)_
- Fix the root cause; don't paper over symptoms. A workaround a reviewer would reject in six months is a defect, not a feature.
- Validate unknown input at the boundary. Treat anything crossing a system boundary (form POST, `localStorage`, external URL, `data-*`) as untrusted until validated.
  - _*data-* trust:_* `data-*` set by the app (theme, scroll-spy) = trusted; `data-*` derived from content/JSON = validate before use; manual `data-*` in authored HTML = untrusted.
- One source of truth for values: color, spacing, radius, shadow, and typography live as _tokens_; components reference tokens, not raw numbers.
- Make the common case simple; push edge-case handling to named, tested helpers.

## 2. TypeScript

- Strict mode on everywhere. Baseline: `strict` + `noUnusedLocals` + `noUnusedParameters` + `verbatimModuleSyntax`.
- **`verbatimModuleSyntax`: import types via `import type`, values via `import`; never mix.** _(CI trap — `tsc --noEmit` fails if broken.)_
- No `any`. If you must, use `unknown` + a type guard, or a named type with a `// why` comment.
- Prefer `interface` for published/extendable object shapes (e.g. `Project`); use `type` for unions, intersections, and derived types.
- Model optional fields with `?` and read them safely (guard before use). Card link resolution is `liveUrl ?? repoUrl ?? fallback`, expressed in render logic, never hard-coded.
- Validate unknown input at boundaries before trusting it (form JSON, `URLSearchParams`, query string). Fail fast with a clear error shape.
- Prefer string-literal unions over `enum` for small closed sets (e.g. `type Status = "loading" | "success" | "error"`): they compile to plain strings and diff cleanly.
- Keep data files typed via interfaces; the JSON is validated against `Project` by the type system plus a runtime test.
- One default export per module (components / config); named exports for utilities and types.
- Use `as const` for literal collections whose values must stay literal (tech-badge lists, status enums) to avoid type widening.

## 3. Tooling & Testing (Vitest + ESLint + Prettier)

No framework; discipline comes from the toolchain.

- ESLint: base config is `eslint:recommended` + `@typescript-eslint/recommended`, with Prettier as the formatting authority (via `eslint-config-prettier` so the two don't fight). No `eslint-disable` without a `// why` reason. Fix the rule, don't silence it.
- Prettier: one shared config. Formatting is automated — never hand-align. `prettier --check` runs in CI.
- Vitest: unit-test pure logic that the user can observe and that lives at boundaries — card link resolution, theme selection, form validation, HSL shade math. First suite: link resolution, theme selection, form validation, HSL math.
- **Test layout: `tests/<component>/<name>.spec.ts` — grouped under the root `tests/` folder, not colocated with `src/`.**
- CI gates every push to `main`. A red pipeline is a merge blocker.

## 4. Styling

- CSS custom properties are the single source of color/spacing truth. Components use tokens (`var(--bg)`, `var(--text)`), never raw hex or ad-hoc numbers.
- **Tokens store literal values** (concrete hex or `hsl(h s l)`). Use `hsl(from …)` / `color-mix()` _only where a token must be tracked by name_ (e.g. the focus ring scales the accent). Do not derive every surface/border via `hsl(from ...)`.
- HSL color model: tokens store `hsl(h s l)` values; tints/shades are computed with `hsl(from …)` math _only for tracking relationships_. Components read `var(--token)`, never raw color values.
- Mobile-first: base rules target the smallest viewport. Scale up with `min-width` media queries; never layer `max-width` overrides on a desktop-first base.
- Consistent hit targets: interactive elements are ≥ 44×44px (Invariant R3).
- Visible focus: every `:focus`-able element has an explicit `:focus-visible` style; never `outline: none` without a replacement.
- Follow the radius, shadow, spacing, and transition _tokens_ defined in `ui-context.md` (single shared scale), not per-component magic numbers.
- **Text-on-accent:** verify WC AA contrast (4.5:1) before finalizing; do not assume the table values pass. Adjust if blue-on-blue falls short.
- Theme: light/dark is a token swap on `html[data-theme]`. The resolved theme is written before first paint (no FOWT flash) via a small synchronous inline script in `<head>` that reads `localStorage` (falling back to `prefers-color-scheme`) and sets `html[data-theme]` immediately; the CSS just consumes the tokens.
- Motion is subtle and gated by `prefers-reduced-motion`.

## 5. API Routes (Cloudflare Workers — form endpoint)

> The Worker is **authored by us** and is buildable/editable as a feature (not "protected").

- Single responsibility: the Worker accepts contact-form POSTs only. Parse and validate the body before any logic runs.
- Contract:
  - Route: `/api/contact`.
  - Fields: `name`, `email`, `message` (all required; `email` validated as a real address). `subject` is _generated deterministically by the Worker_ so every inbound email shares one consistent subject for easy triage.
  - Response shape: `{ status: "success" | "error", message?: string, httpStatus: number }`.
- Validate the payload: required fields present + well-formed; reject malformed JSON with `400`.
- The page renders `loading` locally while the POST is in flight; the Worker returns `success`/`error`. The page mapper treats _anything not `success`_ as a generic `error` state (a `switch` with a `default:` case). The Worker swallows uncaught exceptions into a `500` + error shape.
- **Email-gateway wiring** (destination address, SMTP/SES, secrets) is **defer to the build phase**; the contract above is what the front-end must agree with.

## 6. Data & Storage

- Content = JSON. All project/card data lives in a JSON file consumed through the `Project` model. No project is inlined in markup.
- **V1 scope:** project content is data-driven; Hero / About / Skills / nav copy is static markup for now (may be promoted to the data model later).
- Screenshots are static assets at `assets/screenshots/<id>.png`, referenced by relative path in JSON. Do not embed images in JSON or store them in a DB.
- Theme preference = client-side `localStorage` (persists, read on load). Do not store it on the server.
- Large / generated content belongs in files, not inline. JSON stays author-readable and hand-editable — it is the CMS.
- Keep the schema (`Project` interface) and the data file in sync: add a field to the interface when you add it to the data.

## 7. File & Asset Organization

_Provisional structure — confirm layout against `architecture.md` before building._

```
assets/
  screenshots/<id>.png   # one screenshot per project (screenshots[0])
  resume/<name>.pdf      # PDF resume, reachable in ≤ 2 clicks
  fonts/                 # webfonts (Inter, JetBrains Mono), if self-hosted
src/
  types/
    project.ts           # Project interface (published data shape)
  data/
    projects.json        # content (hand-editable; validated against Project)
  components/            # one folder per section; each = Component.ts + Component.css
    hero/  about/  skills/  projects/  contact/
  theme/                 # system detection, localStorage persistence, FOWT fix
  form/                  # validation + Workers client for /api/contact
  utils/                 # pure, tested helpers (theme, validation, HSL, link resolution)
  styles/                # _tokens.css (custom properties), sections.css, main.css
  main.ts                # app entry: wires data → components, theme, scroll-spy
tests/                   # Vitest; grouped tests/<component>/<name>.spec.ts (root)
index.html               # shell; inline FOWT theme script lives here
context/                 # spec docs (architecture, code-standards, ui-context, project-overview, progress-tracker, ai-workflow-context)
```

- TS modules: camelCase files; PascalCase for exported interfaces/types.
- Components: one folder per section; folder name = section name.
- Tests: `<name>.spec.ts` under `tests/<component>/`.
- Resume reachable: ≤ 2 clicks from the **sticky nav** (Resume nav item added).
