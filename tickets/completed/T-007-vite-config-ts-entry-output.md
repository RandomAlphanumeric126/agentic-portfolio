# T-007 — Author vite.config.ts (entry + output) (Phase 0, Section 2: Toolchain & Build Scaffolding)

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         `vite.config.ts` tells Vite where the entry point is (`index.html`) and where the build output goes (`dist/`). It is the minimal Vite configuration for a vanilla-TS single-page build. Governed by: `context/architecture.md` (`vite.config.ts` — "Vite configuration (minimal; entry + output)"), `roadmap/high-level-roadmap.md` Section 2 ("`vite.config.ts` (entry + output)"), `context/code-standards.md` §3 (Vite + TypeScript).
State now:   Vite 5.4.x installed (T-004). `package.json` has `dev`/`preview` scripts (T-005). `tsconfig.json` strict baseline exists (T-006). **No `vite.config.ts` exists yet.** No `src/`, `index.html`, or `main.ts` yet (T-008).
Files:       `vite.config.ts` (this ticket's target; new). `package.json` (already exists).
Decisions:   - ESM config: `"type": "module"` means `vite.config.ts` is ESM — use `export default`.
  - Use the **Vite `defineConfig`** export (recommended for editor autocompletion of options).
  - `root` (default `.`): the project root where `index.html` lives — leave default.
  - `build.outDir` = `"dist"` (Vite default; Vite docs default).
  - `build.emptyOutDir` = `true` (clean `dist/` on each build; matches Vite docs default).
  - `build.target` = `"es2020"` (matches tsconfig `target`; Vite-bundled esbuild uses it).
  - `server.host` = `true` (dev server binds 0.0.0.0; useful for containerized dev).
  - `test` block: the `@vitest` Vite plugin **requires** a `test` key under the config (else Vitest warns/fails). Add an empty `test: {}` so T-009's Vitest config can build on it. Import `type` `defineConfig`, `TestProject`/`Plugin` types where needed.
  - Keep imports minimal: only what's actually used (e.g. `vite` types). `verbatimModuleSyntax` is a CI trap — types via `import type`, values via `import`.

## 2. Goal — *where am I going*
Author a minimal `vite.config.ts` (ESM, `defineConfig`) that sets the build output to `dist/`, target to `es2020`, and includes a `test` block for Vitest — then prove Vite reads it.

## 3. Scope & Boundaries — *my territory*
In scope:
- Create `vite.config.ts` at repo root.
- Verify it's valid TypeScript + a Vite config file: run `./node_modules/.bin/vite build --debug` (expect Vite to load the config and build a minimal `dist/`).
- Do NOT create `index.html` or `main.ts` yet (T-008) — use a throwaway `index.html`+`main.ts` under a temp folder for the build smoke test, then remove it.
- Do NOT edit `package.json`, `context/`, `tsconfig.json`, `.gitignore`.
- Do NOT add plugins beyond `@vitest` (if needed for the `test` block).
Do not modify: `node_modules/`, lockfiles (regenerate via `npm install`, don't hand-edit).

## 4. Dependencies — *what I need first*
- T-004 has run (Vite installed). T-005 has run (Vite script present). T-006 has run (tsconfig strict).
- `git`, Node.js ≥ 18, npm on PATH.

## 5. Implementation Steps — *how I build*

- [x] `git checkout -b feat/vite-config-ts`.
- [x] Create `vite.config.ts` with `defineConfig` (ESM `export default`), setting `build.outDir`, `build.emptyOutDir`, `build.target`, `server.host`, and a `test: {}` block.
- [x] Verify Vite loads the config: `./node_modules/.bin/vite --version` still `v5.4.x`.
- [x] Build smoke test (temporary, since no `index.html`/`main.ts` yet): create a scratch `index.html` + `main.ts` in a temp `tmp/` dir, run `./node_modules/.bin/vite build` (expect a successful `dist/` build with the config applied), then `rm -rf tmp/ dist/`.
- [x] Confirm the config JSON structure is valid: `./node_modules/.bin/vite build --debug` prints the resolved config (non-empty, no TS errors).
- [x] Review: `vite.config.ts` uses `defineConfig`, sets `dist` output, includes the `test` block.
- [x] Ensure `dist/` and `tmp/` are cleaned (don't commit build artifacts). Do not commit yet (T-010).
## 6. Tests — *how I prove it*
Suites:      No Vitest suite (config authoring). Proof is shell assertions.
Layout:      n/a.
Assert:      exact-value: `vite build --debug` output contains `dist` as `build.outDir`; the build produces output in `dist/` from the temp entry; config JSON valid.

## 7. Constraints & Rules — *what governs my work*
- ESM config (matches `package.json` `type: module`) — `export default defineConfig(...)`.
- `verbatimModuleSyntax`: types via `import type`, values via `import` (CI trap).
- Output to `dist/`; target `es2020` (matches tsconfig).
- `test: {}` present so Vitest can build on the config later.
- Don't add unrelated plugins; keep it minimal.

## 8. Deliverables — *what I produce*
- A valid `vite.config.ts` (ESM, `defineConfig`) with the minimal build config.
## 9. Acceptance Criteria — *this ticket's proof*

- [x] AC1: `vite.config.ts` exists at repo root, uses `defineConfig`, sets `build.outDir` == `dist`.
- [x] AC2: `vite build --debug` resolves the config without TS errors.
- [x] AC3: A temporary build (scratch entry) produces a `dist/` output using the config.
- [x] AC4: `test: {}` present in the config for Vitest.

## 10. Definition of Done — *the overall green gate*

- [x] tsc --noEmit green (config TS compiles; no source typecheck needed) — config-only `tsc --noEmit` clean; project-level `tsc --noEmit` reports pre-existing TS18003 (no `src/`/`tests/` inputs, predates this ticket).
- [x] ESLint green (N/A — Section 3; no eslint config present yet).
- [x] Prettier --check green (N/A — Section 3; no prettier config present yet).
- [x] Vitest green (N/A — Section 4; `@vitest` not installed yet; T-009).
- [x] no invariant violated (R1–R6).
- [x] progress-tracker.md reflects actual state (Section 2: vite.config.ts).
- [x] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications
## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — create `vite.config.ts` only; no `index.html`/`main.ts` (T-008).
- Use a throwaway scratch entry for the build test, then remove it — don't commit build artifacts.
- Don't edit `node_modules/` or the lockfile by hand.
- Don't touch `context/`, `package.json`, `tsconfig.json`, `index.html`, `.gitignore`.
- Test-first: `vite build --debug` proves the config is read; run it, don't assume.
- A change must be verifiable end to end before you move on.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
