# Phase 0 — Section 1: Repository & Version Control

_Context for the Mid agent. Break each subsection below into tightly-scoped tickets for Junior agents to execute. Keep the build green and respect the invariants below._

## Section thesis

Establish the GitHub repository as the single source of truth **and** the access-control layer for the project: a dedicated repo, a Vite/TypeScript-aware `.gitignore`, a sensible default branch, and a **PR → merge → CI** content-edit flow that requires _no runtime authentication_. Everything in the repo is changed via pull request; a green CI pipeline is the merge gate.

> **Boundary note:** The Cloudflare connector / deployment lives in **Phase 0, Section 5**. The CI pipeline itself lives in **Phase 0, Section 6**. Section 1 sets up local + GitHub version control only — it _triggers_ the flow that CI gates, but does not author the pipeline.

## Key constraints (from the spec docs)

- **R2 — Build always green:** No merge to `main` without a green CI (`tsc --noEmit`, ESLint, Prettier, Vitest). The flow must make CI the merge gate.
- **Access control = the repo:** single-developer ownership; the repo (collaborators + PRs) is the only mechanism for change. No CMS, no dashboard, no session.
- **Protected files are generated, not authored:** `node_modules/` and lockfiles (`package-lock.json` / `pnpm-lock.yaml`) are third-party internals — the `.gitignore` must **ignore `node_modules/` but _commit_ lockfiles**. Do not hand-edit lockfiles.
- **Content = data (R1):** `projects.json` is the source of truth. The `.gitignore` must not accidentally ignore `assets/`, `context/`, or the JSON that will be committed later.

---

## Subsection 1.1 — Repository creation & remote bootstrap

**What:** Create the dedicated GitHub repository for the portfolio and link it to the local project as `origin`, producing a clean baseline first commit.

- **Scope:** choose repo slug / visibility / description; `git init` in the project root; connect `origin`; configure the initial remote; make the first baseline commit that seeds the `context/` spec docs into version control.
- **Why:** a dedicated repo is the foundation for the PR → CI → deploy flow and is the project's access layer.
- **Deliverable:** a healthy GitHub repo that the local project pushes to as `main`.
- **Delegates / defers:** the Cloudflare connector (Section 5) and CI pipeline (Section 6).

## Subsection 1.2 — Vite/TypeScript `.gitignore` + default branch

**What:** Add a Vite + TS-aware `.gitignore` and set the default branch to `main` (or `master`, per decision).

- **Scope:** author `.gitignore` (ignore `node_modules/`, `dist/`, `.env*`, editor/OS files, `coverage/`, `*.log` — **keep lockfiles committed**); set default branch; optional `.editorconfig`/`.npmrc` alignment.
- **Why:** keeps build/deps output and machine-specific files out of the repo while preserving generated third-party internals and the assets/data that will be committed later.
- **Deliverable:** a `.gitignore` that correctly excludes build + deps output but preserves `assets/`, `context/`, JSON content, and lockfiles.
- **Delegates / defers:** build-config version pinning (Phase 2 / dedicated build phase).

## Subsection 1.3 — PR → merge → CI content-edit workflow

**What:** Establish and document the git flow that turns the repo into the access-control layer.

- **Scope:** define the branch/PR model (e.g. edits land on a feature branch → pull request → CI runs → green → merge to `main`); communicate the flow so a contributor knows how to ship a content change; optionally encode it via branch protection or a `CONTRIBUTING.md` / `docs/version-control.md`.
- **Why:** content edits = pull requests; a green CI is the merge gate; no runtime auth.
- **Deliverable:** a working + documented PR → merge → CI flow.
- **Delegates / defers:** the CI pipeline definition (Section 6) and the Cloudflare deployment wiring (Section 5).

---

## Open Questions

- **Repo slug / visibility:** what should the repo be named, and should it be public or private? (Content deploys publicly; the repo itself is the access layer.)
- **Default branch:** `main` or `master`?
- **PR enforcement:** should the flow be _documented_ only, or also _enforced_ via GitHub branch-protection rules (e.g. require status checks / required reviews)?
- **Git author identity:** whose `user.name` / `user.email` should own the initial commits?
- **Collaborators:** solo maintainer for now, or add reviewers up front?
