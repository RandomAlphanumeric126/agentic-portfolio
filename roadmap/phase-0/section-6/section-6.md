# Phase 0 — Section 6: CI Green-Gate (GitHub Actions)

_Context for the Mid agent. Wire the verified, deployable starting line: the CI pipeline that runs `tsc --noEmit`, ESLint, Prettier, and Vitest on every `main` push and on every PR. Green = merge/deploy gate (R2). The pipeline is protected — it is edited only with a verifiable change (re-run CI after any edit). This section does *not* author the form logic (Phase 6) or the front-end render layer._

## Section thesis

Author the CI green-gate that turns the four local quality gates into a ver GitHub Actions pipeline: a single workflow, `.github/workflows/ci.yml`, that runs one job per check (`typecheck`, `lint`, `prettier`, `test`), each on a fresh `npm ci` install. Green CI is a merge gate; a red check blocks the PR. This section _completes_ Phase 0's verified starting line (the roadmap's "CI Green-Gate" section) — it does _not_ author the Cloudflare Connector (Section 5) or the domain feature code (Phase 2+).

> **Boundary note:** Section 6 authors the CI _workflow file_ — the thing that _runs_ the build. It does _not_ author the build itself (that's Sections 1–5, already on `main`) and does _not_ author the form logic or the render layer (Phase 6 + Phase 2). The CI file is a "protected" file: edit it only with a verifiable change — re-run the pipeline (locally, then on GitHub) after any edit.

> **Not protected:** `wrangler.toml` + `workers/form.ts` are authored by us (Section 5). The CI file _is_ protected (per `context/ai-workflow.md`).

## Key constraints (from the spec docs)

- **R2 — The build is always green:** No merge to `main` without a green GitHub Actions CI pipeline (`tsc --noEmit`, ESLint, Prettier, Vitest). Green CI is a merge gate. The pipeline is _verified_ — it runs, and it's green, before it ships.
- **Test-first / determinism rail:** Tests are written before the functionality they verify (red → green). The pure-logic suites are the first suites and stay green as the rail the junior builds against. The CI _runs_ the runner that Section 4 proved works end to end.
- **CI green is a merge gate (R2 + `docs/version-control.md`):** Non-green PRs do not merge; fix the branch until all four CI checks pass. Reviewer approves and merges.
- **No `eslint-disable` without a `// why`:** Fix the rule, don't silence it. (Per `context/code-standards.md` §3.)
- **Protected files:** Do _not_ hand-edit `node_modules/` or lockfiles (`package-lock.json`/`pnpm-lock.yaml`); the CI workflow file is protected — edit it only with a verifiable change (re-run CI after editing).
- **Determinism:** Every unit of work is guard-railed by a green test suite + green CI. The CI install is a fresh `npm ci` (lockfile-faithful), not `npm install`, so the runner behaves identically to `npm ci`.
- **PR → merge → CI flow:** This section ships to `main` via a PR (PR-only rule; no direct push), so the pipeline itself is exercised end to end on GitHub before it lands on `main`.

---

## Subsection 6.1 — Install the CI runner (author `.github/workflows/ci.yml`)

**What:** Author a single GitHub Actions workflow, `.github/workflows/ci.yml`, that runs the four quality gates on every `main` push and PR.

- **Scope:** author `.github/workflows/ci.yml` at the repo root (the single source of truth for the CI build). Create the `.github/workflows/` directory if it does not exist.
- **Why:** the four local gates (`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`) were verified locally in Sections 1–4 but never _ran_ on every push — there was no CI. Section 6 wires them into GitHub Actions, so a green build is a durable merge gate (R2).
- **Run matrix:** `on.push.branches = [main]` and `on.pull_request.branches = [main]`. Jobs run on `ubuntu-latest` over a Node 22 matrix; each job does a fresh `npm ci` (lockfile-faithful, reproducible) before its gate.
- **Deliverable:** a `.github/workflows/ci.yml` that, once on GitHub, runs `typecheck`, `lint`, `prettier`, and `test` on every `main` push + PR — green = merge gate.
- **Delegate / defer:** the pipeline edits only with a verifiable change (re-run CI + smoke test after editing); the actual Cloudflare Connector (Section 5) and the domain build (Phase 2+) are out of scope.

**Layout (one job per gate):**

- `typecheck` — runs `tsc --noEmit` via `npm run typecheck`.
- `lint` — runs ESLint via `npm run lint`.
- `prettier` — runs Prettier `--check` via `npm run format:check`.
- `test` — runs Vitest via `npm run test`.

Each job: Checkout → Setup Node 22 (with `npm` cache) → `npm ci` → its gate.

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  typecheck:
    name: typecheck (tsc --noEmit)
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Typecheck
        run: npm run typecheck

  lint:
    name: lint (ESlint)
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Lint
        run: npm run lint

  prettier:
    name: prettier (--check)
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Format check
        run: npm run format:check

  test:
    name: test (Vitest)
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Test
        run: npm run test
```

> **Job-per-gate layout:** one job per check so each has its own status badge and stays green independent of the others — a red lint job fails the PR without needing typecheck to also be red. All jobs must be green for the merge gate (R2).

> **Why `npm ci` (not `npm install`):** CI must be lockfile-faithful — `npm ci` installs the exact versions in `package-lock.json`, so the runner behaves identically to `npm ci` locally and to a clean-room `npm ci` (Sections 2–4 proved reproducible).

> **Node 22 matrix:** the local runtime is Node 22; CI mirrors it (widely-supported CI baseline). Bump the matrix when the runtime is bumped.

## Subsection 6.2 — Smoke test the pipeline (green on GitHub)

**What:** Prove the pipeline runs and is green on GitHub by opening a PR to `main` and watching the CI checks turn green.

- **Scope:** the pipeline that _runs_ the build (this section); the build itself (Sections 1–5) is already green on `main`.
- **Why:** a CI file is only _verified_ once it has actually run on GitHub. The PR-to-`main` flow (PR-only rule) means Section 6 itself exercises the pipeline before it lands.
- **Deliverable:** green `typecheck`, `lint`, `prettier`, `test` checks on the Section 6 PR to `main`.
- **Delegate / defer:** the actual Cloudflare Connector (Section 5) and the domain build (Phase 2+) are out of scope.

**Run (local mirror):** `npm ci` → `npm run typecheck` → `npm run lint` → `npm run format:check` → `npm run test` — all exit 0 (the CI runner's local mirror). **Verify on GitHub:** open the Section 6 PR (`P0-S6` → `main`) and watch CI turn green.

## Subsection 6.3 — Ship via PR to `main`

**What:** Ship Section 6 to `main` via a PR (PR-only rule; no direct push), keep `progress-tracker.md` accurate to the actual built state.

- **Scope:** the CI green-gate + `progress-tracker.md` update.
- **Why:** the pipeline _is_ the merge gate — Section 6 ships on the green CI it defines, exercising the flow it creates.
- **Deliverable:** a merged Section 6 PR to `main` with green CI + an updated `progress-tracker.md`.
- **Delegate / defer:** the reviewer approves + merges (PR-only; the Mid does _not_ perform a merge); the Cloudflare Connector (Section 5) and the domain build (Phase 2+) are out of scope.

**Flow:**

1. `git checkout -b P0-S6 main`; author `.github/workflows/ci.yml` (Section 6.1).
2. Verify locally: `npm ci` → `npm run typecheck` (0) → `npm run lint` (0) → `npm run format:check` (0) → `npm run test` (all passed).
3. `git add .github/workflows/ci.yml context/progress-tracker.md` → commit → `git push`.
4. `gh pr create` (`P0-S6` → `main`); watch CI turn green.
5. Reviewer approves + merges (PR-only; the Mid does not merge).

> **No merge:** the Mid does _not_ perform a merge; the reviewer approves + merges after green CI. The branch `P0-S6` is created; the PR is the path.

## GitHub Actions notes (verified)

- `.github/workflows/ci.yml` — single workflow; `on.push.branches = [main]` + `on.pull_request.branches = [main]`.
- `concurrency: { group, cancel-in-progress }` — builds the latest commit per branch, no queue spam on squash / force-push.
- One job per check — `typecheck` (`npm run typecheck`), `lint` (`npm run lint`), `prettier` (`npm run format:check`), `test` (`npm run test`).
- `node-version` matrix `[22]`; jobs install with `npm ci` (lockfile-faithful).

## Open Questions

- **Node version:** matrix pinned to Node 22 (mirrors local); bump when the runtime is bumped.
- **Status checks on `main`:** `main` is currently un-protected (relaxed, per roadmap); the reviewer approves + merges with green CI. No required-reviewer branch-protection edit is made here.
- **`compatibility_date` / other CI knobs:** none in v1.
