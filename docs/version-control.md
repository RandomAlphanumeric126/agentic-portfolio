# Version Control & PR Workflow

The GitHub repository is the access-control layer for the project. There is **no runtime
authentication** — the repository (and pull requests) is the only mechanism for change.

## Roles

- `main` — the source-of-truth branch. Content on `main` is what gets deployed.
- Contributor branches — work happens on topic branches created from `main`.
- **Pull requests** — the only way to change content. Merging a green build promotes it to `main`.

## The PR → Merge → CI Flow

```mermaid
flowchart LR
    A[Create topic branch from main] --> B[Make content/code change on the branch]
    B --> C[Open a Pull Request to main]
    C --> D[GitHub Actions CI runs]
    D --> E{Green?}
    E -- Yes --> F[Merge PR to main]
    E -- No --> B
    F --> G[Cloudflare Pages auto-deploys main]
```

1. **Branch.** Create a topic branch from `main` for the change. One concern per PR.
2. **Change.** Edit content in the data model (`src/data/projects.json`) or source files —
   never hand-edit project content into markup.
3. **Pull Request.** Open a PR targeting `main`. Describe the change and what it verifies.
4. **CI.** GitHub Actions runs the quality gate on every push to `main` (and PR):
   `tsc --noEmit`, ESLint, Prettier, and Vitest. **A green CI is a merge gate** (invariant R2).
5. **Merge.** Once CI is green, merge the PR to `main`.
6. **Deploy.** Cloudflare Pages auto-deploys the static assets on the push to `main`; the
   Cloudflare Workers endpoint is what powers the contact form.

## Conventions

- **Default branch:** `main`.
- **Branch naming:** short, kebab-case, e.g. `add-project-hero`, `fix-theme-flash`.
- **Commit messages:** conventional, imperative mood, e.g. `feat: add contact form loading state`.
- **One concern per PR:** scope work by verifiability, not file count (see `context/ai-workflow.md`).
- **Protected files:** do not modify `node_modules/`, lockfiles (`package-lock.json`,
  `pnpm-lock.yaml`), or the GitHub Actions CI pipeline definitions unless making a verifiable change.

## Content edits

Project content is data-driven (invariant R1). Edit the JSON `Project` model — never write
content directly into markup. Hero / About / Skills / nav copy is static markup in v1.
