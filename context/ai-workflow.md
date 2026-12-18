# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow. The specs in `context/` define what to build, how to build it, and the current state of progress. Always implement against these specs — do not infer or invent behavior from scratch.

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

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant defined in `architecture.md` was violated.
3. `progress-tracker.md` reflects the completed work.
4. The build is green: `tsc --noEmit`, ESLint, Prettier, and Vitest all pass (CI green).
