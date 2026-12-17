# T-XXX — <Title: verb + noun> — Status: <Ready | Draft | Blocked>

**Read top→bottom. Write the suite (§6) before the code (§5).**

## 1. Context (source of truth) — *where am I*
*Decisions below were settled by the Mid with the Human before authoring — pre-decided; you do not resolve them.*
Why:         <problem / opportunity this solves — the "why">
Governed by: <spec refs that apply — architecture invariants, code-standards rules,
              ui-context tokens, progress-tracker state>
State now:   <what exists today; what progress-tracker says>
Files:       <paths + their role>
Decisions:   <pre-resolved questions, folded in by the Mid → plain bullets, not tasks>
- <decision 1>
- <decision 2>
References:  <short inline quotes of the authoritative source excerpts → plain bullets>
- "…quote #1…"
- "…quote #2…"

## 2. Goal — *where am I going*
<2–3 sentences: the destination. What "built" looks like.>

## 3. Scope & Boundaries — *my territory*
In scope:    <list>
Out of scope:<list — what NOT to touch>
Do not modify:<protected files, unless told>

## 4. Dependencies — *what I need first*
- <other tickets / assets / JSON data that must exist first>

## 5. Implementation Steps — *how I build*
- [ ] step
- [ ] step
- [ ] verify ...

## 6. Tests — *how I prove it*
Suites:      <which pure-logic suites; red → green>
Layout:      tests/<component>/<name>.spec.ts
Assert:      exact-value + boundary; no approximations

## 7. Constraints & Rules — *what governs my work*
- <ticket-scoped imperative rules; general standards → "Per §1">

## 8. Deliverables — *what I produce*
- <files created/modified; docs to sync>

## 9. Acceptance Criteria — *this ticket's proof*
- [ ] AC1 ...
- [ ] AC2 ...

## 10. Definition of Done — *the overall green gate*
- [ ] tsc --noEmit green
- [ ] ESLint green
- [ ] Prettier --check green
- [ ] Vitest green
- [ ] no invariant violated (R1–R6)
- [ ] progress-tracker.md reflects actual state
- [ ] Checkboxes within this ticket are marked to appropriately reflect completed work and verifications

## 11. Execution Guardrails — *stay in bounds*
- Do only what this ticket requires — no "while I'm here" changes.
- Don't invent or assume implementation steps; follow the spec's ordered steps.
- If a step is ambiguous or missing, stop and escalate to the Mid — don't guess.
- Don't touch files outside this ticket's scope (render ≠ Workers endpoint in one ticket).
- Don't modify protected files (node_modules, lockfiles, CI pipeline) unless instructed.
- Test-first: write the suite (red → green) before the feature; verify, don't assume.
- A change must be verifiable end-to-end before you move on. If it isn't, split it.
- Fix the root cause. A workaround a reviewer would reject in six months is a defect.
- Never leave CI red. tsc, ESLint, Prettier, Vitest all green before marking Done.
- Update progress-tracker.md to reflect *actual* state, not *intended*.
- Preserve invariants R1–R6.
- If blocked, escalate — Mid by default; the Human Dev for *unforeseen* issues. Asking for help is normal team behavior, not a failure.
- New packages/deps, CI edits, or schema changes → flag, don't silently add.
