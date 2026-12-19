import { defineConfig, type UserConfigExport } from "vitest/config";

// Vitest runner + config for Phase 0, Section 4 (Test Harness).
//
// The runner targets pure-logic suites under the root `tests/` folder (the
// `tests/<component>/<name>.spec.ts` layout convention). Pure-logic suites
// (HSL math, link resolution, theme selection, form validation) run in the
// `node` environment — no DOM/JS needed — and stay green as the rail the rest
// of the project builds against. `defineConfig` is Vitest's own; the config
// object is narrowed to UserConfigExport so `tsc --noEmit` stays green under
// strict `verbatimModuleSyntax` (Vitest's type surface doesn't merge with Vite's).
export default defineConfig({
  test: {
    // Run pure-logic suites grouped under the root `tests/` folder.
    include: ["tests/**/*.spec.ts"],
    // Pure-logic suites need no DOM.
    environment: "node",
    // Track coverage later (Phase 7) without a global default gate on v1.
    coverage: {
      provider: "v8",
      reportsDirectory: "coverage",
    },
  },
} as UserConfigExport);
