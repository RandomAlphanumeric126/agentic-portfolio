# T-011 — Quality Tooling (ESLint + Prettier) — Status: Ready

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — _where am I_

_Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them._
Why: Section 3 establishes the ESLint + Prettier tooling that becomes the repo's consistency/formatting authority, keeping the build green (Invariant R2). Governed by: `context/code-standards.md` §3 (ESLint base config + one shared Prettier config, Prettier as formatting authority, no `eslint-disable` without `// why`), `roadmap/high-level-roadmap.md` Section 3 ("ESLint (`eslint:recommended` + `@typescript-eslint/recommended` + `eslint-config-prettier`) + one shared Prettier config — the consistency/formatting authority that keeps the build green"), `context/ai-workflow.md` ("Before Moving to the Next Unit: tsc, ESLint, Prettier, Vitest all green").
State now: Section 2 (build toolchain) shipped to `main` via PR #3. `main` is un-protected (relaxed) — ship Section 3 via a PR to `main`, no direct push. `context/progress-tracker.md` lists Section 2 done, Section 3 next.
Files: `package.json`/`package-lock.json` (version-pin tooling + lint/format scripts), `eslint.config.js` (ESM flat config), `.prettier.js` (shared config), `.prettierignore`, new `roadmap/phase-0/section-3/section-3.md`, new `context/progress-tracker.md` update. `dist/`, `node_modules/` git-ignored (do not commit).
Decisions: - Use ESLint 9 ESM flat config (`eslint.config.js`), matching `package.json` `"type": "module"`.

- ESLint lints `.ts` + `.js`; Markdown/JSON formatted by Prettier (not linted) — mirrors the CI gate.
- `eslint-config-prettier` last so formatting rules win (ESLint + Prettier do not fight).
- Version-pin tooling; lockfile updates via `npm install` (do NOT `npm audit fix` or hand-edit).
- Ship Section 3 to `main` via PR #4 (PR-only rule; no direct push).
  References: - "ESLint: base config is `eslint:recommended` + `@typescript-eslint/recommended`, with Prettier as the formatting authority (via `eslint-config-prettier`)... No `eslint-disable` without a `// why` reason." — `context/code-standards.md` §3
- "Prettier: one shared config. Formatting is automated — never hand-align. `prettier --check` runs in CI." — `context/code-standards.md` §3

## 2. Goal — _where am I going_

Install + version-pin ESLint + Prettier, author the shared Prettier config + ESLint flat config, wire `lint` + `format` + `format:check` scripts, and confirm `tsc --noEmit`, ESLint, `prettier --check`, and `vite build` are all green. Then ship the tooling to `main` via a PR and update `progress-tracker.md`.

## 3. Scope & Boundaries — _my territory_

In scope:

- Install + version-pin tooling (`eslint`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@eslint/js`, `globals`, `eslint-config-prettier`, `prettier`).
- Author `.prettier.js` (shared) + `.prettierignore`.
- Author `eslint.config.js` (ESM flat config).
- Add `lint`, `lint:fix`, `format`, `format:check` scripts to `package.json`.
- Remove stale compiled `src/main.js` + `.map` (sibling of `main.ts`).
- Section doc + progress-tracker update + PR to `main`.
  Out of scope:
- The CI pipeline that _runs_ ESLint + Prettier (Section 6) — do NOT author GitHub Actions here.
- Cloudflare deployment wiring (Section 5).
- Adding a Vitest suite (Section 4).
  Do not modify: `node_modules/`, lockfiles by hand, `context/` prose (only `progress-tracker.md`).

## 4. Dependencies — _what I need first_

- Section 2 build toolchain shipped to `main` (T-010).
- Git usable; remote `origin` = `https://github.com/RandomAlphanumeric126/agentic-portfolio`; branch protection relaxed.
- `git identity` set: `Jon` / `contact@jon.blue`.

## 5. Implementation Steps — _how I build_

- [ ] `npm install --save-dev eslint@^9 @typescript-eslint/eslint-plugin@^8 @typescript-eslint/parser@^8 @eslint/js@^9 globals@^15 eslint-config-prettier@^9 prettier@^3` (version-pin tooling).
- [ ] Author `.prettier.js` (ESM shared config: `semi:true, singleQuote:true, trailingComma:"all", printWidth:100, tabWidth:2, endOfLine:"lf"` + `.prettierignore`).
- [ ] Author `eslint.config.js` (ESM flat config: `eslint:recommended` + `@typescript-eslint/recommended` + `eslint-config-prettier` last; lint `.ts` + `.js`).
- [ ] Add `lint`, `lint:fix`, `format`, `format:check` scripts to `package.json`.
- [ ] Remove stale `src/main.js` + `src/main.js.map`.
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` — all must exit 0.
- [ ] Run `prettier --write .` so the whole repo follows Prettier (formatting authority).
- [ ] Create a PR (`P0-S3` → `main`); verify CI (placeholder); merge; keep `progress-tracker.md` accurate.

## 6. Tests — _how I prove it_

Suites: No Vitest suite (delivery/continuity step). Proof is shell + git assertions.
Layout: n/a.
Assert: exact-value: `npm run typecheck` → 0; `npm run lint` → 0; `npm run format:check` → 0; `npm run build` → 0; `git show main:eslint.config.js` exists; `git show main:.prettier.js` exists; `context/progress-tracker.md` lists Section 3 as Completed.

## 7. Constraints & Rules — _what governs my work_

- Ship via PR to `main` (PR-only rule; no direct push) — even though protection is relaxed.
- CI must be green before merge (R2). Placeholder CI exists; Section 6 defines the real gate.
- Keep `progress-tracker.md` accurate to the _actual_ built state (not intended).
- Don't touch `node_modules/`, lockfiles by hand, `context/` prose, or the CI pipeline.
- Preserve R1–R6.
- No `eslint-disable` without a `// why` reason.

## 8. Deliverables — _what I produce_

- A merged PR shipping ESLint + Prettier tooling (config + scripts + section doc) to `main`.
- An updated `context/progress-tracker.md` recording Section 3 as complete.

## 9. Acceptance Criteria — _this ticket's proof_

- [ ] AC1: `main` contains `eslint.config.js` (ESM flat config) + `.prettier.js` (shared config) + `package.json` `lint`/`format` scripts + `package-lock.json` pinned tooling.
- [ ] AC2: `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run build` (0) green on the merged branch.
- [ ] AC3: `context/progress-tracker.md` reflects Section 3 as Completed and Next Up = Section 4 (Test Harness / Vitest).
- [ ] AC4: `dist/` and `node_modules/` not committed to `main`; stale `src/main.js` removed.
- [ ] AC5: The Section 3 PR merged to `main` with CI green.

## 10. Definition of Done — _the overall green gate_

- [ ] tsc --noEmit green
- [ ] ESLint green (flat config, lints `.ts` + `.js`)
- [ ] Prettier --check green (shared config)
- [ ] Vitest green (N/A — Section 4, later)
- [ ] no invariant violated (R1–R6)
- [ ] progress-tracker.md reflects actual state
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — _stay in bounds_

- Do only what this ticket requires — commit the ESLint + Prettier tooling + sync `progress-tracker.md`; do NOT add the CI pipeline, Cloudflare, or Vitest.
- Ship via PR, not a direct push (even with relaxed protection).
- Don't hand-edit `node_modules/` or the lockfile.
- Don't modify `context/` prose; update only `progress-tracker.md`.
- A change must be verifiable end to end before you move on.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- If blocked, escalate — Mid by default; the Human Dev for _unforeseen_ issues.
