# Progress Tracker

Update this file after every meaningful implementation change.

The progress sections below (Current Phase / Current Goal / Completed / In Progress / Next Up) are the backbone of continuity — keep them accurate so a fresh agent can resume a conversation where context was lost.

## Current Phase

- Foundations & Bootstrap

## Current Goal

- Author `vite.config.ts` (ESM `defineConfig`, entry + output) for the minimal Vite build (T-007). Branch `feat/vite-config-ts`.

## Completed

- [x] Section 1.1 — Repository creation & remote bootstrap (local `git init` + seed commit; remote push pending a later ticket once credentials are supplied).
- [x] `docs/version-control.md` — PR → merge → CI flow documentation (referenced by §1.3).
- [x] README stub at project root.
- [x] Git identity configured (`Jon` / `contact@jon.blue`), default branch `main`.
- [x] Section 1.2 — Vite/TypeScript .gitignore + default branch finalization (T-002).
- [x] Section 1.3 — PR → merge → CI workflow documentation + branch protection (T-003, merged via PR #1). Workflow rules documented in `docs/version-control.md` (PR-only, CI green = merge gate, 1 approving review by Jon, deferred email-gateway note). Branch protection on `main` enabled: required status check `ci` (placeholder — rename when §6 CI lands), 1 required approving review, enforce admins.
- [x] T-006 — `tsconfig.json` strict baseline (Ph 0, Section 2): strict baseline with `compilerOptions` (`strict`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `target: ES2020`, `module: ESNext`, `moduleResolution: bundler`, `esModuleInterop`, `skipLibCheck`, `forceConsistentCasingInFileNames`, `declaration: false`, `sourceMap`, `isolatedModules`, `lib`, `allowImportingTsExtensions`), `include: [src, tests]`, `exclude: [node_modules, dist]`; `tsc --showConfig` validates config. Feature branch `feat/tsconfig-json`.
- [x] T-007 — `vite.config.ts` authored (Ph 0, Section 2: Toolchain & Build Scaffolding): ESM `defineConfig` export; `build.outDir: 'dist'`, `build.emptyOutDir: true`, `build.target: 'es2020'`, `server.host: true`, `test: {}`. Cast to `UserConfigExport` to satisfy Vite's type (its `UserConfig` lacks `test`). Verified via `vite build --debug` (config loaded, `outDir: 'dist'`, no TS errors) and a scratch `tmp/` build producing `dist/` (then cleaned). `tsc --noEmit` clean on the config file (project-level `tsc --noEmit` still reports the pre-existing TS18003 — no `src/`/`tests/` inputs yet, predates this ticket). Feature branch `feat/vite-config-ts`.

## In Progress

- (none)

## Next Up

- T-008 — Folder scaffold (`src/`, `tests/`, `public/`, `workers/`, `context/`) + `index.html`/`main.ts` entry stub.

## Open Questions

- None.

## Architecture Decisions

- Repository: `agentic-portfolio` (public), default branch `main`, description + README stub (per T-001, pre-decided by the Mid).
- Access control = the GitHub repo; no runtime auth; content edits ship via pull request. Green CI (`tsc --noEmit`, ESLint, Prettier, Vitest) is a merge gate (Invariant R2).

## Hand-off Notes (for future session)

- Local git repo initialized with default branch `main` and a seed commit containing all spec docs + README + docs/version-control.md. `.gitignore` is committed and configured.
