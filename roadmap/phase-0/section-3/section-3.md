# Phase 0 — Section 3: Quality Tooling (ESLint + Prettier)

_Context for the Mid agent. Build the ESLint + Prettier tooling so the build stays green and consistency is enforced — this is the consistency/formatting authority referenced throughout the specs. Keep the build green and respect the invariants below._

## Section thesis

Install and version-pin **ESLint** and **Prettier**, then author the shared configuration that makes them the repo's consistency + formatting authority: a Prettier config shared across the whole repo (Markdown, HTML, JSON, TS/JS) and an ESLint flat config combining `eslint:recommended` + `@typescript-eslint/recommended` + `eslint-config-prettier` (so the two never fight). Wire `lint` + `format` + `format:check` scripts and confirm the whole project is green end to end so `tsc --noEmit`, ESLint, and `prettier --check` all pass — the verified, deployable starting line (Invariant R2).

> **Boundary note:** The actual CI pipeline that _runs_ ESLint + Prettier lives in **Phase 0, Section 6**. Section 3 authors the configuration and scripts and proves they pass locally; Section 6 wires them into GitHub Actions. This section does _not_ author the Actions workflow.

## Key constraints (from the spec docs)

- **R2 — Build always green:** No file reaches `main` unless `tsc --noEmit`, ESLint, Prettier, and Vitest all pass. The tooling must be green before it ships.
- **R1 — Content = data:** Do not hand-write project content; do not touch `projects.json` (later). The tooling config must not accidentally exclude the `assets/`, `context/`, or data files from formatting.
- **No `eslint-disable` without a `// why`:** Fix the rule, don't silence it. (Per `context/code-standards.md` §3.)
- **One shared Prettier config:** Formatting is automated — never hand-align. (Per `context/code-standards.md` §3.)
- **ESLint + Prettier do not fight:** Use `eslint-config-prettier` so Prettier's formatting rules win. (Per `context/code-standards.md` §3.)
- **Version-pin tooling:** Install + version-pin the tooling in `package.json`/`package-lock.json`. (Per roadmap Section 2.)
- **Protected files:** Do not hand-edit `node_modules/` or lockfiles (`package-lock.json`/`pnpm-lock.yaml`) — the lockfile updates automatically via `npm install`, but do not `npm audit fix` or bump major versions of existing deps.

---

## Subsection 3.1 — Install + version-pin tooling

**What:** Install ESLint + Prettier (+ the supporting `@typescript-eslint` packages and `eslint-config-prettier`) as devDependencies and version-pin them.

- **Scope:** `npm install --save-dev eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser @eslint/js globals eslint-config-prettier prettier`; the versions are pinned to `^` ranges that resolve to compatible major versions.
- **Why:** version-pinning makes the toolchain reproducible so `npm ci` on every CI runner yields the same ESLint + Prettier behavior.
- **Deliverable:** a pinned toolchain in `package.json` + `package-lock.json` that any clean-room `npm ci` can reproduce.
- **Delegates / defers:** the CI pipeline that consumes the tooling (Section 6).

```bash
npm install --save-dev \
  eslint@^9 \
  @typescript-eslint/eslint-plugin@^8 \
  @typescript-eslint/parser@^8 \
  @eslint/js@^9 \
  globals@^15 \
  eslint-config-prettier@^9 \
  prettier@^3
```

> **Note on ESLint 9 flat config:** ESLint 9 uses the modern ESM flat config (`eslint.config.js`) rather than the legacy `.eslintrc`. The config is authored in the flat format. ESLint 9.x had an ESM double-instantiate issue where named imports resolve to `undefined` on the second module load — the config guards against this with `.default` fallbacks.

## Subsection 3.2 — Shared Prettier config

**What:** Author one shared Prettier config applied across the whole repo (not per-filesystem) + a `.prettierignore`.

- **Scope:** author `.prettier.js` (ESM, matches `package.json` `"type": "module"`) and `.prettierignore`.
- **Why:** one shared config is the single source of truth for formatting; formatting is automated, never hand-aligned.
- **Deliverable:** `prettier --check .` and `prettier --write .` operate uniformly across TS/JS/Markdown/HTML/JSON.
- **Config values:** `semi: true`, `singleQuote: true`, `trailingComma: "all"`, `printWidth: 100`, `tabWidth: 2`, `endOfLine: "lf"`.
- **`.prettierignore`:** keep `dist/`, `node_modules/`, `coverage/`, `*.log`, `.DS_Store`, and `package-lock.json` (third-party lockfile) out of Prettier's scope.

```js
// .prettier.js (ESM)
export default {
  semi: true,
  singleQuote: true,
  trailingComma: "all",
  printWidth: 100,
  tabWidth: 2,
  endOfLine: "lf",
};
```

## Subsection 3.3 — ESLint flat config

**What:** Author the ESLint flat config combining the base recommended rules + TypeScript support + Prettier, so the two do not fight.

- **Scope:** author `eslint.config.js` (ESM flat config).
- **Rules:** `eslint:recommended` (base), `@typescript-eslint/recommended` (TS), and `eslint-config-prettier` (last, so formatting rules win).
- **Scope:** lint `.ts` + `.js` (the compiled `src/main.js` is linted too, hence the ESLint config must handle JS globals). Do not lint Markdown/JSON (formatting authority is Prettier, not ESLint).
- **Why:** consistent style + catch untyped-ness; the consistency authority the rest of the project builds against.
- **Deliverable:** `eslint . --ext .ts,.js` passes with zero errors.

## Subsection 3.4 — npm scripts + green gate

**What:** Add `lint`, `lint:fix`, `format`, and `format:check` scripts to `package.json` and confirm the full quality gate is green.

- **Scope:** add scripts + confirm `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build` all pass.
- **Why:** the scripts are the local mirror of the CI gate; a green local build mirrors a green CI build.
- **Deliverable:** `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run build` (0).
- **Delegate:** the CI pipeline that runs these scripts (Section 6).

## Open Questions

- **Markdown + JSON lint:** should the future CI also lint Markdown/JSON? For now, Prettier is the formatting authority for those; if ESLint is added later, scope it explicitly.
- **Editor integration:** should an `.editorconfig` or an ESLint VS Code extension be added so `format-on-save` matches `prettier --write`? (Optional; not part of this section.)
- **CI job name:** once Section 6 lands, the placeholder CI status-check context from Section 1.3 becomes the real job — keep the name consistent.
