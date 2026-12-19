# Phase 0 — Section 4: Test Harness (Vitest)

_Context for the Mid agent. Install + version-pin Vitest, author the Vitest config, establish the `tests/<component>/<name>.spec.ts` layout convention, and prove the runner works end to end with a smoke test — the verified, deployable test-first rail the rest of the project builds against._

## Section thesis

Install and version-pin **Vitest**, then author the Vitest config that fixes the pure-logic suite layout and environment, and create a smoke test that proves the runner works end to end. This is the **Test-First / determinism rail** (roadmap §2): the first suite written _before_ the functionality it verifies, so tests are an objective gate, not an after-the-fact rubber stamp. This section does _not_ author the domain suites (HSL, link resolution, theme, form) — those are test-first at their respective phase starts (Phase 1 / Phase 3 / Phase 5 / Phase 6).

> **Boundary note:** The CI pipeline that _runs_ Vitest lives in **Phase 0, Section 6**. Section 4 authors the runner + config + smoke suite and proves it locally; Section 6 wires it into GitHub Actions. This section does _not_ author the Actions workflow.

## Key constraints (from the spec docs)

- **R2 — Build always green:** No file reaches `main` unless `tsc --noEmit`, ESLint, Prettier, and Vitest all pass. The test harness must be green before it ships.
- **Test-first / determinism rail:** Tests are written _before_ the functionality they verify (red → green). Pure-logic suites are the first suites and stay green as the rail the junior builds against.
- **Test layout convention:** `tests/<component>/<name>.spec.ts` — grouped under the root `tests/` folder (not colocated with `src/`). This section establishes the convention with its first suite.
- **Test-first discipline:** codified in Phase 1; this section's runner goes into practice there.
- **No `eslint-disable` without a `// why`:** Fix the rule, don't silence it. (Per `context/code-standards.md` §3.)
- **Version-pin tooling:** Install + version-pin the tooling in `package.json`/`package-lock.json`. (Per roadmap Section 2.)
- **Protected files:** Do not hand-edit `node_modules/` or lockfiles (`package-lock.json`/`pnpm-lock.yaml`) — the lockfile updates automatically via `npm install`, but do not `npm audit fix` or bump major versions of existing deps.

---

## Subsection 4.1 — Install + version-pin Vitest

**What:** Install Vitest as a devDependency and version-pin it.

- **Scope:** `npm install --save-dev vitest@^2`; the version is pinned to a `^` range that resolves to a compatible major version.
- **Why:** version-pinning makes the test runner reproducible so `npm ci` on every CI runner yields the same Vitest behavior.
- **Deliverable:** a pinned Vitest in `package.json` + `package-lock.json` that any clean-room `npm ci` can reproduce.
- **Delegates / defers:** the CI pipeline that _runs_ Vitest (Section 6).

```bash
npm install --save-dev vitest@^2
```

> **Note on the runner type:** Vitest ships on top of Vite, so it builds on the existing `vite.config.ts` `test: {}` key (positioned by Section 2). This section authors the standalone `vitest.config.ts` (see 4.2) to make the runner's pure-logic configuration self-documenting.

## Subsection 4.2 — Vitest config

**What:** Author `vitest.config.ts` (ESM) that fixes the suite layout, environment, and coverage provider.

- **Scope:** author `vitest.config.ts` (ESM, matches `package.json` `"type": "module"`).
- **Why:** the config is the single source of truth for how/where the runner executes — the rail the junior builds against.
- **Config values:**
  - `include: ["tests/**/*.spec.ts"]` — pure-logic suites grouped under the root `tests/` folder, following the `tests/<component>/<name>.spec.ts` convention.
  - `environment: "node"` — pure-logic suites (HSL math, link resolution, theme selection, form validation) need no DOM/JS.
  - `coverage` — v8 provider, reports to `coverage/` (tracked by Phase 7; a `coverage/` entry is git-ignored).
- **Deliverable:** `npm run test` (`vitest run`) discovers and runs the suite.
- **Type note:** `defineConfig` is Vitest's own; the config object is narrowed to `UserConfigExport` so `tsc --noEmit` stays green under strict `verbatimModuleSyntax` (Vitest's type surface doesn't merge with Vite's).

```ts
// vitest.config.ts (ESM)
import { defineConfig, type UserConfigExport } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.spec.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      reportsDirectory: "coverage",
    },
  },
} as UserConfigExport);
```

## Subsection 4.3 — Smoke test (runner E2E)

**What:** Author `tests/smoke/smoke.spec.ts`, a smoke test proving the Vitest runner works end to end (red → green).

- **Scope:** author `tests/smoke/smoke.spec.ts`.
- **Why:** a deterministic smoke test proves the runner is wired red → green — the first suite, written _before_ the functionality it verifies, so tests are an objective gate (not a rubber stamp). It's also the first file in the new `tests/<component>/<name>.spec.ts` convention.
- **Deliverable:** `npm run test` discovers and runs the smoke suite; 4 tests pass (assertion context + exact-value + boundary + import).
- **Test-first discipline:** the suite is authored and shown red before `npm run test` goes green.

## Subsection 4.4 — npm script + green gate

**What:** Confirm the `test` script (`vitest run`) is wired and the full quality gate is green.

- **Scope:** `package.json` already has `"test": "vitest run"` (positioned by Section 2); confirm the runner is green.
- **Why:** the script is the local mirror of the CI gate; a green local build mirrors a green CI build.
- **Deliverable:** `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run test` (all passed), `npm run build` (0).
- **Delegate:** the CI pipeline that runs these scripts (Section 6).

## Open Questions

- **Coverage gate:** should `coverage` run in CI with a threshold (Phase 7), or just track coverage locally for now? (Deferred.)
- **Editor integration:** should a Vitest VS Code extension be added so `test` runs on save? (Optional; not part of this section.)
- **Runner type:** should pure-logic suites use `node` or `jsdom` later? (node for now — HSL math, link resolution, theme, form need no DOM.)
