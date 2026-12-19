# T-101 — Test-First Discipline & Contract — Status: Draft

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — _where am I_

_Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them._
Why: Phase 1 (Test Foundation & Pure-Logic Suites) needs a written contract that codifies _how_ the suite subagents will build — so the junior agent (T-102, HSL Shade Math) builds test-first against a deterministic rail instead of inferring discipline from scratch. Governed by: `roadmap/high-level-roadmap.md` Phase 1 ("Only HSL executes in Phase 1; the other three suites are authored test-first at their respective phase starts"), `roadmap/high-level-roadmap.md` "Test-first / determinism rail" block, `context/code-standards.md` §3 (Test layout + determinism), `context/architecture.md` R2 (build-always-green), `context/ai-workflow.md` "Scope by verifiability".
State now: Phase 0 complete & verified green. Vitest runner lives (`tests/smoke/smoke.spec.ts`, `node` env, `tests/**/*.spec.ts`). `tests/<component>/<name>.spec.ts` convention exists but is not yet written into the per-phase discipline. No discipline/contract ticket exists yet.
Files: `tickets/T-101-test-first-discipline-contract.md` (new ticket — the sole deliverable of _this_ ticket; no `src/` code), `context/progress-tracker.md` (update: Phase 1 + T-101 in progress).
Decisions:

- Red → green TDD is the governing cycle: a test is written _before_ the feature it verifies, so the suite is an objective gate, not an after-the-fact rubber stamp.
- The tier model is: junior _implements_ a suite → mid _verifies_ against tests + green CI → senior _escalates_ when the mid fails.
- Determinism is non-negotiable: exact-value + boundary assertions; `as const` for numeric literals used as asserted literals; prefer concrete values (e.g. `toBe(4)`) over `toBeGreaterThan(0)`.
- Test layout is `tests/<component>/<name>.spec.ts` (root `tests/`, NOT colocated with `src/`); pure-logic runs in the `node` environment (no DOM).
- Scope is by _verifiability_, not file count.
  References: - "Tests are written _before_ the functionality they verify (red → green)... Pure-logic suites... stay green as the rail the junior builds against. Each phase _starts_ by authoring + going green on that phase's dedicated test suite, then implementing." — `roadmap/high-level-roadmap.md` "Test-first / determinism rail"
  - "Pure-logic suites (HSL math, link resolution, theme selection, form validation) are the first suites and stay green as the rail the rest of the project builds against." — `roadmap/high-level-roadmap.md`
  - "Vitest: unit-test pure logic that the user can observe and that lives at boundaries... First suite: link resolution, theme selection, form validation, HSL math." + "Test layout: `tests/<component>/<name>.spec.ts` — grouped under the root `tests/` folder, not colocated with `src/`." — `context/code-standards.md` §3
  - "Each phase _starts_ by authoring + going green on that phase's dedicated test suite, then implementing." — `roadmap/high-level-roadmap.md`

## 2. Goal — _where am I going_

A written, section-level contract that codifies red→green TDD, the junior-implements / mid-verifies-against-tests-and-green-CI / senior-escalates tier model, the determinism standards, and the `tests/<component>/<name>.spec.ts` + `node`-env layout — plus a `progress-tracker.md` update showing Phase 1 + T-101 in progress. This is authoring-only: no `src/` HSL shade math is built here (that is T-102).

## 3. Scope & Boundaries — _my territory_

In scope:

- Author `tickets/T-101-test-first-discipline-contract.md` in the exact `TICKET-TEMPLATE.md` format, header `# T-101 — Test-First Discipline & Contract — Status: Draft`, filling all 11 sections.
- Codify: red→green TDD; tier model; determinism (exact-value + boundary, `as const`, concrete-over-`toBeGreaterThan`); test layout + naming; scope-by-verifiability.
- Update `context/progress-tracker.md`: Phase 1 in progress, T-101 in progress, next T-102 (HSL suite). Keep Phase 0 row "complete & verified green".

Out of scope:

- Authoring the HSL Shade Math Suite (T-102).
- Building any `src/utils/` HSL shade math, HSL conversions, or `color-mix()` accent scaling.
- Authing the Theme / Link / Form suites (authored test-first at their respective phase starts).
- Editing `src/` code, `main.ts`, `index.html`, or any component.
- Editing `context/architecture.md`, `context/code-standards.md`, `context/ai-workflow.md`, `context/ui-context.md`, or `roadmap/` prose (only `progress-tracker.md` moves).
- Editing `node_modules/`, lockfiles, or the CI pipeline.

Do not modify: `node_modules/`, lockfiles by hand, CI pipeline definitions, `context/` prose (only `progress-tracker.md`), and anything on `main` (work only on `phase-1-subagents`).

## 4. Dependencies — _what I need first_

- Phase 0 complete & verified green (T-008 → T-014).
- Vitest runner live: `vitest.config.ts` (`include: ["tests/**/*.spec.ts"]`, `environment: "node"`), `tests/smoke/smoke.spec.ts`.
- `context/` specs + `roadmap/high-level-roadmap.md` Phase 1 rows (read top→bottom before authoring).
- `tickets/TICKET-TEMPLATE.md` (match the established format precisely).

## 5. Implementation Steps — _how I build_

- [ ] Read `context/architecture.md` (R1–R6, esp. R2 build-always-green), `context/code-standards.md` (test-first + determinism + layout), `context/ai-workflow.md` (scope-by-verifiability), `roadmap/high-level-roadmap.md` Phase 1 rows, `tickets/TICKET-TEMPLATE.md` top→bottom.
- [ ] Create `tickets/T-101-test-first-discipline-contract.md` from `TICKET-TEMPLATE.md`; set header to `# T-101 — Test-First Discipline & Contract — Status: Draft`.
- [ ] §1 Context: fold in governing spec refs (markdown-links), Phase 0 state, and the four pre-resolved decisions (TDD cycle, tier model, determinism, layout/scope rule).
- [ ] §2 Goal: "written contract + progress-tracker update; HSL not built here."
- [ ] §3 Scope & Boundaries: in scope = this ticket file + progress-tracker; out of scope = all HSL/theming/render suites + `src/` code.
- [ ] §4 Dependencies: Phase 0 green + Vitest runner + spec reads.
- [ ] §5 Implementation Steps: authoring-only ordered steps (all checkboxes here reflect the authoring work).
- [ ] §6 Tests: describe the contract the suite subagents must follow (red→green, `tests/<component>/<name>.spec.ts`, exact-value + boundary, `as const`, `node` env). Proof of _this_ ticket = `npm run typecheck`/`lint`/`format:check`/`test` green over the authored Markdown + the smoke suite.
- [ ] §7 Constraints & Rules: ticket-scoped imperatives (exact template format, no `src/` code, preserve invariants).
- [ ] §8 Deliverables: the new ticket + `progress-tracker.md` update.
- [ ] §9 Acceptance Criteria: one AC per section, each checkable.
- [ ] §10 Definition of Done: tsc / ESLint / Prettier / Vitest all green + invariants preserved + progress-tracker reflects actual state.
- [ ] §11 Execution Guardrails: do-only-what-this-ticket-requires, no "while I'm here", escalate when ambiguous, never leave CI red, update progress-tracker to _actual_ state.

## 6. Tests — _how I prove it_

- Suites: _The contract authorizes the following pure-logic suites for subagents to build red→green (authored at their phase start); T-101 does not author the HSL suite itself._
  - HSL Shade Math Suite — _executed in Phase 1_ (T-102): surface/border lightness deltas (dark +3/+11; light +2/−14 — light-surface delta reconciled at drill time), focus-ring `color-mix()` accent scaling, HSL conversions.
  - Theme Selection Suite — _test-first at Phase 3 start_.
  - Link Resolution Suite — _test-first at Phase 5 start_.
  - Form Validation Suite — _test-first at Phase 6 start_.
- Layout: `_tests/<component>/<name>.spec.ts_` — grouped under the root `_tests/_ folder, _not_ colocated with `_src/_; pure-logic suites run in the _node_ environment (no DOM).
- Assert: _exact-value + boundary; no approximations_ — prefer concrete (`toBe(4)`, `toBe(-14)`) over `toBeGreaterThan(0)`; use `as const` for numeric literals used as asserted literals.

_T-101's own proof_ (authoring is deterministic, so it too must go green): `npm run typecheck` → 0, `npm run lint` → 0, `npm run format:check` → 0 (Prettier-formatted Markdown), `npm run test` → green (the smoke suite still passes; the ticket file is Prettier-formatted, not linted).

## 7. Constraints & Rules — _what governs my work_

- Match `TICKET-TEMPLATE.md` exactly: header `# T-101 — Test-First Discipline & Contract — Status: Draft`, all 11 sections present, `**Read top→bottom. Write the suite (§6) before the code (§5).**` line.
- Author-only: no `src/` HSL shade math, no `src/utils/`, no new `.spec.ts` beyond the contract describing them. The HSL suite belongs to T-102.
- Keep it a tight, readable spec — a wall of text defeats the purpose. It must be enough for T-102 to execute the HSL suite test-first.
- `progress-tracker.md` reflects the _actual_ built state, not _intended_.
- Preserve invariants R1–R6; R2 (build-always-green) is a merge gate.
- Test-first discipline is the subject AND the method: the contract codifies red→green, and the authoring itself is verified green.
- Don't touch `node_modules/`, lockfiles, CI pipeline, or `context/` prose.

## 8. Deliverables — _what I produce_

- `tickets/T-101-test-first-discipline-contract.md` — the discipline + contract spec (all 11 sections).
- `context/progress-tracker.md` — updated to show Phase 1 + T-101 in progress; Phase 0 row still "complete & verified green"; next = T-102 (HSL suite).

## 9. Acceptance Criteria — _this ticket's proof_

- [ ] AC1: `tickets/T-101-test-first-discipline-contract.md` exists with header `# T-101 — Test-First Discipline & Contract — Status: Draft` and all 11 sections populated (verbatim `TICKET-TEMPLATE.md` skeleton).
- [ ] AC2: The contract codifies red→green TDD (test first, then code) as the governing cycle.
- [ ] AC3: The contract codifies the tier model: junior implements → mid verifies against tests + green CI → senior escalates.
- [ ] AC4: The contract codifies determinism: exact-value + boundary assertions; `as const` for asserted numeric literals; concrete values preferred over `toBeGreaterThan(0)`.
- [ ] AC5: The contract states the `tests/<component>/<name>.spec.ts` layout (root `tests/`, not colocated) + `node` environment.
- [ ] AC6: The contract codifies scope-by-_verifiability_ (not file count).
- [ ] AC7: `context/progress-tracker.md` shows Phase 1 in progress, T-101 in progress, next T-102 (HSL suite); Phase 0 row unchanged ("complete & verified green").
- [ ] AC8: `src/` has no HSL shade math authored (HSL belongs to T-102); only the ticket + progress-tracker moved.
- [ ] AC9: CI still green over the authored state — `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run test` (green).

## 10. Definition of Done — _the overall green gate_

- [ ] tsc --noEmit green
- [ ] ESLint green
- [ ] Prettier --check green (the new `.md` ticket + `progress-tracker.md` are Prettier-formatted)
- [ ] Vitest green (the smoke suite still passes in `node`)
- [ ] no invariant violated (R1–R6)
- [ ] progress-tracker.md reflects actual state
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — _stay in bounds_

- Do only what this ticket requires — author the contract + sync `progress-tracker.md`; do NOT build HSL shade math, theming, link resolution, form validation, or any `src/` code.
- Don't invent or assume implementation steps; follow the spec's ordered steps. The HSL suite is T-102 — leave it unauthored.
- If a step is ambiguous or missing, stop and escalate to the Mid — don't guess.
- Don't touch files outside this ticket's scope (this ticket moves `tickets/T-101.md` + `context/progress-tracker.md` only; not `src/`, not `context/` prose).
- Don't modify protected files (`node_modules/`, lockfiles, CI pipeline) unless instructed.
- Test-first: the contract codifies red→green, and the authoring itself is verified green before marking Done.
- A change must be verifiable end-to-end before you move on. If it isn't, split it.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect _actual_ state, not _intended_.
- Preserve invariants R1–R6 (esp. R2 — build-always-green).
- If blocked, escalate — Mid by default; the Human Dev for _unforeseen_ issues. Asking for help is normal team behavior, not a failure.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
