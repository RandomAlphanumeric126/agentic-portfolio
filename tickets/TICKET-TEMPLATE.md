# T-XXX — <Title: verb + noun> — Status: <Ready | Draft | Blocked>

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — _where am I_

_Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them._
Why: <problem / opportunity this solves — the "why">
Governed by: <spec refs that apply — architecture invariants, code-standards rules,
ui-context tokens, progress-tracker state>
State now: <what exists today; what progress-tracker says>
Files: <paths + their role>
Decisions: <pre-resolved questions, folded in by the Mid → plain bullets, not tasks>

- <decision 1>
- <decision 2>
  References: <short inline quotes of the authoritative source excerpts → plain bullets>
- "…quote #1…"
- "…quote #2…"

## 2. Goal — _where am I going_

<2–3 sentences: the destination. What "built" looks like.>

## 3. Scope & Boundaries — _my territory_

In scope: <list>
Out of scope:<list — what NOT to touch>
Do not modify:<protected files, unless told>

## 4. Dependencies — _what I need first_

- <other tickets / assets / JSON data that must exist first>

## 5. Implementation Steps — _how I build_

- [ ] step
- [ ] step
- [ ] verify ...

## 6. Tests — _how I prove it_

- Suites: _<which pure-logic suites; red → green>_
- Layout: _`tests/<component>/<name>.spec.ts`_
- Assert: _exact-value + boundary; no approximations_

## 7. Constraints & Rules — _what governs my work_

- <ticket-scoped imperative rules; general standards → "Per §1">

## 8. Deliverables — _what I produce_

- <files created/modified; docs to sync>

## 9. Acceptance Criteria — _this ticket's proof_

- [ ] AC1 ...
- [ ] AC2 ...

## 10. Definition of Done — _the overall green gate_

- [ ] tsc --noEmit green
- [ ] ESLint green
- [ ] Prettier --check green
- [ ] Vitest green
- [ ] no invariant violated (R1–R6)
- [ ] progress-tracker.md reflects actual state
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — _stay in bounds_

- Do only what this ticket requires — no "while I'm here" changes.
- Don't invent or assume implementation steps; follow the spec's ordered steps.
- If a step is ambiguous or missing, stop and escalate to the Mid — don't guess.
- Don't touch files outside this ticket's scope (render ≠ Workers endpoint in one ticket).
- Don't modify protected files (node_modules, lockfiles, CI pipeline) unless instructed.
- Test-first: write the suite (red → green) before the feature; verify, don't assume.
- A change must be verifiable end-to-end before you move on. If it isn't, split it.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect _actual_ state, not _intended_.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for _unforeseen_ issues. Asking for help is normal team behavior, not a failure.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
