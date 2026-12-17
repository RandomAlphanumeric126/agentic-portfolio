# T-006 — Author tsconfig.json strict baseline (Phase 0, Section 2: Toolchain & Build Scaffolding)

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         `tsconfig.json` is the TypeScript compiler's contract. It enforces the strictness the whole project builds on. Because the CI gate (R2) runs `tsc --noEmit`, a correct strict baseline prevents loose typing from ever reaching `main`. Governed by: `context/code-standards.md` §2 "TypeScript" (the authoritative spec for this file), `roadmap/high-level-roadmap.md` Section 2 ("`tsconfig.json` (strict baseline)"), `context/ai-workflow.md` (green CI gate).
State now:   TypeScript 5.4.x installed (T-004). `package.json` has a `typecheck` script (`tsc --noEmit`, T-005). **No `tsconfig.json` exists yet.** `tsc --noEmit` currently has nothing strict to check.
Files:       `tsconfig.json` (this ticket's target; new). Note the file at `node_modules/`/`bin/tsc` is the CLI (do not edit); we author `tsconfig.json` (the compiler options).
Decisions:   - TypeScript 5.4.x strict baseline per `code-standards.md` §2:
  - `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"verbatimModuleSyntax": true`
  - `"target": "ES2020"`, `"module": "ESNext"`, `"moduleResolution": "bundler"` (Vite/ESM-friendly)
  - `"esModuleInterop": true`, `"skipLibCheck": true`
  - `"forceConsistentCasingInFileNames": true`, `"declaration": false`, `"sourceMap": true`
  - `"isolatedModules": true` (safe re-export for esbuild/Vite)
  - `"lib": ["ES2020", "DOM", "DOM.Iterable"]` (browser + TS DOM types available for the portfolio)
  - `"include": ["src", "tests"]`, `"exclude": ["node_modules", "dist"]`
  - `"allowImportingTsExtensions": false` (do not import `.ts` with extension)
  - `"noEmit": true` is **not** baked into tsconfig (the `typecheck` script passes `--noEmit`); keep the config buildable so `vite build`/`tsc` can emit `dist/` when needed.

## 2. Goal — *where am I going*
Author a strict `tsconfig.json` matching `code-standards.md` §2, covering target/module/moduleResolution/lib/include/exclude and the strict family of flags, then prove the compiler reads it.

## 3. Scope & Boundaries — *my territory*
In scope:
- Create `tsconfig.json` with the exact strict baseline above.
- Verify the compiler reads it: `./node_modules/.bin/tsc --showConfig` prints the options (sanity check the JSON is valid).
- Do NOT create `src/` folders or entry stubs (T-008).
- Do NOT touch `package.json`, `context/`, `.gitignore`, or `index.html`.
- Do NOT add ESLint/Prettier configs.
Do not modify: `node_modules/`, lockfiles (regenerate via `npm install`, don't hand-edit).

## 4. Dependencies — *what I need first*
- T-004 has run (TypeScript installed). T-005 has run (`package.json` present).
- `git`, Node.js ≥ 18, npm on PATH.

## 5. Implementation Steps — *how I build*
- [x] `git checkout -b feat/tsconfig-json`.
- [x] Create `tsconfig.json` with the exact options listed in §1 (JSON, valid, 2-space indented).
- [x] Validate it parses: `./node_modules/.bin/tsc --showConfig` (expect the options printed; non-empty output).
- [x] Confirm `tsc` picks up `strict: true`: run `./node_modules/.bin/tsc --strict --showConfig` or just trust `--showConfig` output showing `"strict": true`.
- [x] Sanity: with no source files yet, `./node_modules/.bin/tsc --noEmit` should exit `0` (empty program compiles clean). Do not `cd` into `src/` (doesn't exist yet).
- [x] Review: `tsconfig.json` is valid JSON, all strict flags present, `include`/`exclude` correct.
- [ ] Do not commit yet (T-010 commits the batch). But ensure the file is staged-ready.

## 6. Tests — *how I prove it*
Suites:      No Vitest suite (config authoring). Proof is shell assertions.
Layout:      n/a.
Assert:      exact-value: `tsc --showConfig` output contains `"strict"`, `"noUnusedLocals"`, `"noUnusedParameters"`, `"verbatimModuleSyntax"`, `"moduleResolution"` == `"bundler"`, `"include"` contains `"src"` and `"tests"`.

## 7. Constraints & Rules — *what governs my work*
- Match `code-standards.md` §2 **exactly** — strict baseline + the four named flags. `verbatimModuleSyntax` is a CI trap (`tsc --noEmit` fails if broken): types via `import type`, values via `import`.
- `moduleResolution: bundler` + `module: ESNext` (Vite/ESM). Don't use `node` resolution.
- `include: ["src", "tests"]` — tests live under `tests/` (per code-standards.md §3), and config must typecheck them.
- `verbatimModuleSyntax` stays `true`; `noEmit` stays off (script-level).
- Don't over-tune; this is the *baseline*, not a finished config.

## 8. Deliverables — *what I produce*
- A valid `tsconfig.json` with the strict baseline.

## 9. Acceptance Criteria — *this ticket's proof*
- [x] AC1: `tsconfig.json` exists at repo root and is valid JSON.
- [x] AC2: `tsc --showConfig` output contains all strict flags + `verbatimModuleSyntax`.
- [x] AC3: `moduleResolution` == `bundler`; `include` contains `src` and `tests`.
- [x] AC4: `tsc --noEmit` exits `0` with the empty program (no source yet).

## 10. Definition of Done — *the overall green gate*
- [x] tsc --noEmit green (passes with empty program; config valid)
- [x] ESLint green (N/A — Section 3)
- [x] Prettier --check green (N/A — Section 3)
- [x] Vitest green (N/A — Section 4)
- [x] no invariant violated (R1–R6)
- [x] progress-tracker.md reflects actual state (Section 2: tsconfig.json strict baseline)
- [x] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — create `tsconfig.json` only; no entry stub, no `src/` scaffolding (T-008).
- Don't invent stricter flags than the spec mandates; match `code-standards.md` §2 verbatim.
- Don't edit `node_modules/` or the lockfile by hand.
- Don't touch `context/`, `package.json`, `index.html`, `.gitignore`.
- Test-first: `tsc --showConfig` proves the config is read; run it, don't assume.
- A change must be verifiable end to end before you move on.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
