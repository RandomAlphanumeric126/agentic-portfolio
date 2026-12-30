# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow. The specs in `context/` define what to build, how to build it, and the current state of progress. Always implement against these specs — do not infer or invent behavior from scratch.

## Branch & Change Workflow

Always modify project files on a **topic branch**, never on `main` directly. Before editing any project file, follow these steps in order:

1. **Create a new branch off `main`** before making any change. `git switch -c <branch-name>` creates and checks out a new branch from `main`.
2. **Never work in the `main` branch directly** unless expressly instructed. `main` is the source-of-truth branch — content there is what gets deployed to production.
3. **Never perform a merge.** Changes land in `main` **only** via a Pull Request (PR-only rule; no direct push). Open a PR, keep CI green, get an approving review, then merge.
4. **Keep `progress-tracker.md` accurate to the actual built state** (not the intended/planned state) — record what is actually shipped on the branch, not what is planned.

> Rationale: `main` deploys to production, so keep it stable; the PR gate stops untested, unreviewed changes from landing. See `docs/version-control.md` for the full PR → Merge → CI flow.

## Spec Writing Conventions

Specs describe the desired end-state of a refinement — the destination, not a status report. A reader must not mistake a *planned* feature for a *done* one, so follow tense and scope discipline when writing one:

- **Desired / to-be behavior** reads in the subjunctive / future — `shall be`, `to be`, `required`, `becomes`.
- **Kept / existing behavior** is marked **KEEP** (or "existing", "unchanged").
- **Removed behavior** is marked **REMOVE** (or "removed", "deleted").
- **Brand-new behavior** is marked **NEW**.
- **New / removed / changed** markers live at the spot of the change so a spec reads like a checklist of the work to do.
- **Deferred / Expansion** and **Non-goals** sections capture what is intentionally *not* built.

## Scoping Rules

- Work on one feature unit at a time.
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single implementation step.

## When to Split Work

Split an implementation step if it combines:

- Render-layer / UI changes and the form-endpoint (Cloudflare Workers) changes.
- Render-layer changes and SEO / metadata changes (meta tags, Open Graph, sitemap, robots).
- Theme logic (system detection, `localStorage` persistence, no-flash-before-first-paint) and anything unrelated to theming.
- Behavior not clearly defined in the context specs.

**Scope work by verifiability, not file count.** Single-file, single-concern work is preferred. If a change must span multiple files, either:

- **Split** it into ordered, sequential single-file tasks, or
- **Escalate** it to a larger-capability model.

If a change cannot be verified end to end quickly, the scope is too broad — split it.

## Protected Files

Do not modify the following unless explicitly instructed:

- `node_modules/` and lockfiles (e.g. `package-lock.json`, `pnpm-lock.yaml`) — third-party library internals.
- Generated third-party foundational and dependency files.
- The GitHub Actions CI pipeline definitions — keep them green; edit them only with a verifiable change.

> The Cloudflare Workers form endpoint and its `wrangler.toml` config are **authored by us** and are buildable/editable as a feature — they are _not_ protected. Configure the contact form via the standard workflow.

## Keeping Docs in Sync

Update the relevant `context/` spec whenever implementation changes:

- System architecture or boundaries
- Storage model decisions
- Code conventions or standards
- Feature scope

Progress state must reflect the actual state of the implementation, not the intended state.

## Scratch Space & Workspace Boundary

Agents operate **inside the local workspace only**. Keep all scratch / intermediate files inside the project and clean them up when done.

### Use the local `temp/` directory (not the system `tmp/`)

- When you need scratch space (draft files, intermediate build output, copied fixtures, logs, test payloads), use the project-local `temp/` directory at the **workspace root** — never the OS `/tmp/` directory.
- `temp/` lives next to `src/`, `dist/`, and `node_modules/`. Reference it as a path **relative to the workspace root**, e.g. `temp/draft.txt`, `temp/build-output/`.
- `temp/` is scratch-only: populate it, read from it, and **delete its contents when the work is done** so it does not accumulate junk. A `.gitkeep` marker is committed so the empty directory exists even when clean.
- `temp/` is git-ignored (see `.gitignore`) — scratch files are never committed, so you are free to write and overwrite freely without polluting the repo.
- **Why:** `temp/` is deterministic and editor-visible, keeps every file you create inside the workspace (see below), and avoids OS-specific `/tmp/` paths that land outside the project.

### Do not work outside the workspace

- **The workspace root is the project boundary.** Treat `/home/Jon/Projects/Web/portfolio_six-context-method` as the limit of your file operations.
- Do not read, write, edit, or create files **outside** the workspace — e.g. in the home directory (`~/`), `~/Desktop`, `/tmp/`, or an unrelated project. Do not edit project files by copying them to `tmp/`, modifying them there, and copying them back.
- Do not run commands from, or create scratch artifacts in, a directory other than the workspace root. If you must run a command rooted elsewhere (e.g. `npm install` in a sibling project), `cd` into it — but still keep all *edits* to this project's files inside its tree.
- **Why:** changes outside the workspace are not tracked by git, are not covered by the build/CI gates, and are not deployed. Everything that matters for this project lives inside the workspace.

> Practical loop: make a change inside the workspace → verify (build, tests, lint, prettier) inside the workspace → clean up `temp/` → ship via the branch / PR workflow above.

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant defined in `architecture.md` was violated.
3. `progress-tracker.md` reflects the completed work.
4. The build is green: `tsc --noEmit`, ESLint, Prettier, and Vitest all pass (CI green).
