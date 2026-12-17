# T-008 — Scaffold folders + entry stub (index.html + main.ts) (Phase 0, Section 2: Toolchain & Build Scaffolding)

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         The configs (T-004–T-007) point at `index.html` (Vite entry) and `main.ts` (Vite/TS entry), but neither exists — so `tsc` and `vite build` have nothing to compile. This ticket creates the directory layout **and** minimal entry stubs so the toolchain compiles green. It is the *structure*, not the site shell (Phase 2 authors the real `index.html`). Governed by: `context/architecture.md` (System Boundaries — the folder layout: `src/`, `tests/`, `public/`, `workers/`), `roadmap/high-level-roadmap.md` Section 2 ("folder scaffold (`src/`, `tests/`, `public/`, `workers/`, `context/`)"), `context/code-standards.md` §7 (file/asset organization), `context/project-overview.md` §Scope (vanilla TS single-page app).
State now:   Configs exist: `tsconfig.json` (T-006, `include: ["src", "tests"]`, `target ES2020`), `vite.config.ts` (T-007, ESM `defineConfig`, Vite). **No `src/`, `tests/`, `public/`, `index.html`, or `main.ts` exist yet.** No content, no real components.
Files:       `index.html` (new; Vite entry at repo root), `src/main.ts` (new; app entry), `src/index.css` (new; optional minimal CSS for the smoke test), `src/vite-env.d.ts` (new; Vite type ambient declarations — lets Vite's `.ts`/`.css` imports typecheck under tsconfig).
Decisions:   - Entry layout: `index.html` references `src/main.ts` via `<script type="module" src="/src/main.ts">`.
  - `main.ts` stub: a single-responsibility entry that registers hooks to be filled later; comment the seams clearly:
    ```ts
    import './index.css';
    // --- Seams for later phases (fill in Phase 3–6) ---
    // Phase 3: theme init (apply html[data-theme] before first paint)
    // Phase 5: scroll-spy + nav active state
    // Phase 5/6: data-driven render of sections from projects.json
    // Phase 6: contact form wiring
    const app = document.querySelector<HTMLElement>('#app');
    if (app) {
      app.innerHTML = '<h1>Portfolio (build OK)</h1>';
    }
    console.log('Build scaffold loaded.');
    ```
  - `src/vite-env.d.ts`:
    ```ts
    /// <reference types="vite/client" />
    ```
  - `public/`: create empty (placeholder for SEO files in Phase 2; `.gitkeep` not required — skip to avoid a tracked empty dir; document that it is populated in Phase 2).
  - Do NOT create a full component set or real content (Phase 2–5).
  - Do NOT create `context/` again (it exists at repo root; `include` in tsconfig references `src`/`tests` only for TS; `context/` is prose).

## 2. Goal — *where am I going*
Create the `src/`, `tests/`, `public/`, `workers/`, `context/` directory scaffold and minimal entry stubs (`index.html` + `src/main.ts` + `src/index.css` + `src/vite-env.d.ts`) so Vite can build and TypeScript can typecheck a real program.

## 3. Scope & Boundaries — *my territory*
In scope:
- Create directories: `src/`, `tests/`, `public/`, `workers/` (empty dirs are documented; `context/` already exists).
- Create `index.html` (Vite entry at root), `src/main.ts` (entry stub), `src/index.css` (minimal CSS, optional smoke test), `src/vite-env.d.ts` (Vite ambient types).
- Ensure Vite build + `tsc` compile green against the stubs.
- Do NOT author the site shell, components, routing, data model, theme, or form (Phase 2–6).
- Do NOT add content to `projects.json` (Phase 4).
- Do NOT touch `context/` prose, `package.json`, `.gitignore`, `tsconfig.json`, `vite.config.ts`.
Do not modify: `node_modules/`, lockfiles (regenerate via `npm install`, don't hand-edit).

## 4. Dependencies — *what I need first*
- T-004 has run (Vite + TS installed). T-005 has run (scripts). T-006 has run (tsconfig with `include: ["src", "tests"]`). T-007 has run (`vite.config.ts`).
- `git`, Node.js ≥ 18, npm on PATH.

## 5. Implementation Steps — *how I build*
- [ ] `git checkout -b feat/scaffold-folders-entries`.
- [ ] Create directories: `mkdir -p src tests public workers context` (context/ may already exist; idempotent).
- [ ] Create `index.html` at repo root with `<head>` (charset, viewport, `<title>`, `<link rel="stylesheet" href="/src/index.css">`) and `<body>` with `<main id="app"></main>` + `<script type="module" src="/src/main.ts">`.
- [ ] Create `src/vite-env.d.ts` with `/// <reference types="vite/client" />`.
- [ ] Create `src/index.css` with a minimal rule (e.g. `body { margin: 0; font-family: system-ui; }`).
- [ ] Create `src/main.ts` with the stub above.
- [ ] Typecheck: `./node_modules/.bin/tsc --noEmit` (expect exit 0 — the stub + ambient types compile green under the strict tsconfig).
- [ ] Build smoke test: `./node_modules/.bin/vite build` (expect a successful `dist/` bundling `main.ts` → `index.html`, then `rm -rf dist/`).
- [ ] Review: scaffold matches architecture.md boundaries; entry stub registers the Phase 3–6 seams in comments; no content authored.
- [ ] Ensure `dist/` cleaned. Do not commit yet (T-010).

## 6. Tests — *how I prove it*
Suites:      No Vitest suite yet (Section 4 adds Vitest + smoke test in T-009). Proof is shell assertions here.
Layout:      n/a.
Assert:      exact-value: `tsc --noEmit` exits `0`; `vite build` produces a `dist/` bundle from `src/main.ts` + `index.html`; `src/main.ts` comment mentions all four phase seams (theme, scroll-spy, render, form).

## 7. Constraints & Rules — *what governs my work*
- Match `architecture.md` boundaries: `src/`, `tests/`, `public/`, `workers/`, `context/`.
- Vite entry = `index.html` at root; `main.ts` imported as `<script type="module">` (ESM).
- `verbatimModuleSyntax` CI trap: no imports in `main.ts` (it has none) — trivially satisfied, but keep `index.css` imported via value `import`.
- Single-responsibility `main.ts`: minimal; it registers seams, it does not implement them.
- No content authored (R6): the stub renders a literal `<h1>` placeholder, not project data.

## 8. Deliverables — *what I produce*
- `src/`, `tests/`, `public/`, `workers/` directories.
- `index.html` (Vite entry), `src/main.ts` (entry stub), `src/index.css`, `src/vite-env.d.ts`.

## 9. Acceptance Criteria — *this ticket's proof*
- [ ] AC1: `src/main.ts`, `src/index.css`, `src/vite-env.d.ts`, `index.html` all exist.
- [ ] AC2: `tsc --noEmit` exits `0` against the stub program.
- [ ] AC3: `vite build` produces a `dist/` bundle from the entry stub, then `dist/` is removed.
- [ ] AC4: `main.ts` comments register the Phase 3/5/6 seams; no real component logic implemented.

## 10. Definition of Done — *the overall green gate*
- [ ] tsc --noEmit green (stub compiles under strict tsconfig)
- [ ] ESLint green (N/A — Section 3)
- [ ] Prettier --check green (N/A — Section 3)
- [ ] Vitest green (N/A — Section 4)
- [ ] no invariant violated (R1–R6 — no content authored; R6 stub renders placeholder)
- [ ] progress-tracker.md reflects actual state (Section 2: scaffold + entry stub)
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — create the scaffold + entry stub; do NOT author the site shell, components, or content.
- Don't invent seams beyond the four documented (theme, scroll-spy, render, form).
- Don't hand-edit `node_modules/` or the lockfile.
- Don't touch `context/` prose, `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`.
- Test-first: `tsc --noEmit` + `vite build` prove the stub compiles; run them, don't assume.
- A change must be verifiable end to end before you move on.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
