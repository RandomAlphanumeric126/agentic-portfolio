# T-010 — Commit build toolchain to `main` + sync progress-tracker (Phase 0, Section 2: Toolchain & Build Scaffolding)

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         Sections 2.1–2.6 produced a fully green toolchain (Vite + TS installed/pinned, `package.json` + `tsconfig.json` + `vite.config.ts` authored, scaffold + entry stub, `tsc` + `vite build` green) on a feature branch. This ticket ships it to `main` and keeps `progress-tracker.md` accurate so a fresh agent can resume unguided (continuity invariant). Governed by: `docs/version-control.md` (PR → merge → CI flow; content edits ship via PR), `roadmap/high-level-roadmap.md` Section 2 ("the verified, deployable starting line"), `context/progress-tracker.md` ("Update this file after every meaningful implementation change").
State now:   All Section 2 work complete on a `feat/*` branch. `git` usable; remote `https://github.com/RandomAlphanumeric126/agentic-portfolio`. **Branch protection is RELAXED until P0/S6 (CI Green-Gate)** so this ticket *can* merge to `main`. `context/progress-tracker.md` still lists Section 1 as done; Section 2 not yet recorded.
Files:       `context/progress-tracker.md` (edit; keep accurate — this is the continuity state), `package.json`/`package-lock.json`/`tsconfig.json`/`vite.config.ts`/`index.html`/`src/main.ts` (all on the feature branch to be committed). `dist/` git-ignored (do not commit).
Decisions:   - Ship Section 2 to `main` via a single PR (PR-only rule; no direct push).
  - Because branch protection is relaxed (until P0/S6), the PR can merge directly to `main` once CI is green.
  - `progress-tracker.md` records Section 2 as done and moves "Next Up" to Section 3 (ESLint + Prettier) — the next Phase 0 section.

## 2. Goal — *where am I going*
Create a PR from the Section 2 feature branch, merge it to `main` once CI is green, update `progress-tracker.md` to reflect the built state, and confirm the `main` branch holds the full build toolchain.

## 3. Scope & Boundaries — *my territory*
In scope:
- `git add` the Section 2 files (excluding `dist/`, `node_modules/` per `.gitignore`).
- Create + push a PR (`feat/build-toolchain`) to `main`.
- Verify CI runs (placeholder CI = nothing yet; Section 6 defines the real gate) and merge.
- Update `context/progress-tracker.md` (Current Phase / Current Goal / Completed / Next Up / Open Questions).
- Do NOT modify `context/` prose docs (architecture, code-standards, ui-context, project-overview, ai-workflow) — only `progress-tracker.md`.
- Do NOT add the CI pipeline (Section 6).
- Do NOT touch Cloudflare (Section 5).
Do not modify: `node_modules/`, lockfiles (commit them; don't hand-edit), `main` directly (use a PR).

## 4. Dependencies — *what I need first*
- T-004..T-009 have run (toolchain installed, configs authored, scaffold built, green).
- Git usable; remote `origin` = `https://github.com/RandomAlphanumeric126/agentic-portfolio`; branch protection relaxed.
- `git identity` set: `Jon` / `contact@jon.blue` (T-002).

## 5. Implementation Steps — *how I build*
- [ ] On the Section 2 feature branch: `git add -A` (stage `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/`, but NOT `dist/`/`node_modules/`).
- [ ] `git status` — confirm the right files staged, `dist/`/`node_modules/` untracked/ignored.
- [ ] `git commit -m "feat: build toolchain — Vite + TypeScript install, tsconfig, vite.config, scaffold, green build"`.
- [ ] `git push -u origin <feature-branch>` (push the feature branch to `main`'s remote).
- [ ] Open a PR (`feat/build-toolchain` → `main`) via GitHub UI or CLI (`gh pr create`).
- [ ] Verify CI runs; merge the PR to `main` (CI green gate — placeholder CI in Section 6; until then, the relaxed protection permits the merge).
- [ ] `git pull --rebase origin main` locally; confirm `main` holds all Section 2 files.
- [ ] Update `context/progress-tracker.md`:
  - Current Phase = Foundations & Bootstrap
  - Current Goal = Establish toolchain + build scaffolding (Vite + TS installed/pinned, tsconfig, vite.config, scaffold, green build)
  - Completed = [T-001, T-002, T-003, + Section 2: V-004..V-009]
  - Next Up = Section 3 — Quality Tooling (ESLint + Prettier)
  - Open Questions = none (or note the placeholder CI status-check context from Section 1.3 to be replaced once P0/S6 lands)
- [ ] Commit the `progress-tracker.md` update (PR #2 or fold into the section-2 PR per your merge preference).

## 6. Tests — *how I prove it*
Suites:      No Vitest suite (delivery/continuity step). Proof is shell + git assertions.
Layout:      n/a.
Assert:      exact-value: `git log --oneline main` shows the Section 2 commits; `git show main:package.json | grep '"build"'` shows the script; `context/progress-tracker.md` lists Section 2 as Completed.

## 7. Constraints & Rules — *what governs my work*
- Ship via PR to `main` (PR-only rule; no direct push) — even though protection is relaxed.
- CI must be green before merge (R2). Placeholder CI exists; the real gate is Section 6.
- Keep `progress-tracker.md` accurate to the *actual* built state (not intended).
- Don't touch `node_modules/`, lockfiles by hand, `context/` prose, or the CI pipeline.
- Preserve R1–R6 (no content authored; `progress-tracker.md` sync is prose-only).

## 8. Deliverables — *what I produce*
- A merged PR shipping Section 2 build toolchain to `main`.
- An updated `context/progress-tracker.md` recording Section 2 as complete.

## 9. Acceptance Criteria — *this ticket's proof*
- [ ] AC1: `main` contains `package.json` (scripts), `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `package-lock.json`.
- [ ] AC2: The Section 2 PR merged to `main` with CI green.
- [ ] AC3: `context/progress-tracker.md` reflects Section 2 as Completed and Next Up = Section 3.
- [ ] AC4: `dist/` and `node_modules/` not committed to `main`.

## 10. Definition of Done — *the overall green gate*
- [ ] tsc --noEmit green (main holds a green-compiling toolchain)
- [ ] ESLint green (N/A — Section 3, later)
- [ ] Prettier --check green (N/A — Section 3, later)
- [ ] Vitest green (N/A — Section 4, later)
- [ ] no invariant violated (R1–R6)
- [ ] progress-tracker.md reflects actual state
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — commit Section 2 + sync `progress-tracker.md`; do NOT add the CI pipeline or Cloudflare.
- Ship via PR, not a direct push (even with relaxed protection).
- Don't hand-edit `node_modules/` or the lockfile.
- Don't modify `context/` prose; update only `progress-tracker.md`.
- A change must be verifiable end to end before you move on.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state, not *intended*.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
