# T-009 — Baseline build verification (Phase 0, Section 2: Toolchain & Build Scaffolding)

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         Sections 2.1–2.5 produced configs + a scaffold, but nothing has been *compiled* against them. This ticket runs the two gates that prove the toolchain is fully wired and green: `tsc --noEmit` (typecheck) and `vite build` (bundle). Green here = the "verified, deployable starting line" the Phase 0 thesis promises. Governed by: `roadmap/high-level-roadmap.md` Section 2 ("Install + version-pin tooling — not the site shell") + Phase 0 thesis ("the verified, deployable starting line"), `context/architecture.md` (Typecheck = `tsc --noEmit`; Build = Vite), `context/ai-workflow.md` (build always green; CI gate).
State now:   Configs present: `package.json` (scripts `build`/`typecheck`, T-005), `tsconfig.json` strict (T-006), `vite.config.ts` (T-007). Scaffold + entry stub present: `index.html`, `src/main.ts`, `src/index.css`, `src/vite-env.d.ts` (T-008). Tools installed: Vite 5.4.x, TypeScript 5.4.x (T-004). **No `dist/` has been built; no `tsc` run against the stub.** No CI pipeline yet (Section 6).
Files:       `dist/` (built by `vite build`; git-ignored, removed after), `package-lock.json` (regenerate only if deps change), no new source.
Decisions:   - Verification uses the `package.json` scripts so the junior exercises the real commands CI will use:
  - `npm run typecheck` → `tsc --noEmit`
  - `npm run build` → `tsc && vite build` (typecheck gates the bundle)
- The build must be reproducible from a clean checkout via `npm ci` (verify once).

## 2. Goal — *where am I going*
Prove the toolchain compiles green: `npm run typecheck` exits `0` and `npm run build` produces a valid `dist/` bundle from the entry stub. The toolchain is verified and ready for handoff to later phases.

## 3. Scope & Boundaries — *my territory*
In scope:
- Run `npm run typecheck` and `npm run build`; confirm green.
- Verify `dist/` contains the bundled `main.js` (or `.mjs`) + an `index.html` referencing it.
- Verify a clean-room `npm ci` reproduces the install (lockfile integrity).
- Clean `dist/` after verification (git-ignored, but don't leave stray artifacts).
- Do NOT modify `src/main.ts` (fix only if a real type error appears).
- Do NOT add ESLint/Prettier/Vitest config (Sections 3–4).
- Do NOT touch `context/`, `.gitignore`, `tsconfig.json`, `vite.config.ts`.
Do not modify: `node_modules/` (don't hand-edit), lockfiles (regenerate via `npm ci`, don't hand-edit).

## 4. Dependencies — *what I need first*
- T-004 has run (tools installed). T-005..T-008 have run (configs + scaffold).
- `git`, Node.js ≥ 18, npm on PATH.

## 5. Implementation Steps — *how I build*
- [ ] `git checkout -b feat/baseline-build-verification`.
- [ ] `npm run typecheck` → expect exit `0` (stub + ambient types compile under strict tsconfig).
- [ ] `npm run build` → expect exit `0` and a `dist/` folder with bundled JS + `index.html`.
- [ ] Inspect `dist/`: confirm it contains the bundled `main.*` JS and an `index.html` that loads it.
- [ ] Clean-room check (once): `rm -rf node_modules` then `npm ci` → expect a clean, lockfile-reproducible install; re-run `npm run typecheck` to confirm green.
- [ ] Clean `dist/` after verification (`rm -rf dist/`).
- [ ] Review: both gates green; toolchain reproducible. Do not commit `dist/` or `node_modules/`.

## 6. Tests — *how I prove it*
Suites:      No Vitest suite (Section 4 adds the smoke test). Proof is the two green gates.
Layout:      n/a.
Assert:      exact-value: `npm run typecheck` exit `0`; `npm run build` exit `0`; `dist/` contains a bundled JS file + `index.html`; `npm ci` reproduces install green.

## 7. Constraints & Rules — *what governs my work*
- Both gates MUST be green before marking Done (R2: build always green).
- Use the `package.json` scripts (`typecheck`/`build`) — those are what CI runs later.
- `npm ci` (not `npm install`) for the clean-room check — proves lockfile reproducibility.
- Don't leave `dist/` or `node_modules/` tracked; `.gitignore` handles them.
- Don't author content or components; the stub is all that's here.

## 8. Deliverables — *what I produce*
- A green `npm run typecheck` + `npm run build`.
- A reproducible install verified via `npm ci`.
- Clean `dist/` removed.

## 9. Acceptance Criteria — *this ticket's proof*
- [ ] AC1: `npm run typecheck` exits `0` (strict tsconfig passes against the stub).
- [ ] AC2: `npm run build` exits `0` and produces a valid `dist/` bundle.
- [ ] AC3: `dist/` contains the bundled entry JS + `index.html` referencing it.
- [ ] AC4: `npm ci` reproduces a clean, green install.

## 10. Definition of Done — *the overall green gate*
- [ ] tsc --noEmit green (`npm run typecheck` exit 0)
- [ ] ESLint green (N/A — Section 3, later)
- [ ] Prettier --check green (N/A — Section 3, later)
- [ ] Vitest green (N/A — Section 4, later)
- [ ] no invariant violated (R1–R6 — no content authored; stub renders placeholder)
- [ ] progress-tracker.md reflects actual state (Section 2: toolchain verified green)
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — run the two gates; do NOT fix unrelated issues "while you're here".
- If a real type error appears in the stub, fix the root cause (don't suppress with `// @ts-ignore`); re-run typecheck.
- Don't hand-edit `node_modules/` or the lockfile; regenerate via `npm ci`.
- Don't touch `context/`, `.gitignore`, `tsconfig.json`, `vite.config.ts`.
- Test-first: run the gates; don't assume they're green.
- A change must be verifiable end to end before you move on (both gates green).
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
