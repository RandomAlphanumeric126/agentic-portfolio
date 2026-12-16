# agentic-portfolio

Single-developer portfolio site built with a spec-driven, "AI-Native" workflow: vanilla
TypeScript (HTML + CSS + TS), a data-driven content model, and a GitHub repository that
acts as the access-control layer. There is **no runtime authentication** — the repository
(and pull requests) is the only mechanism for change.

## What this repo contains

- `context/` — spec directory: the source of truth for what to build.
  - `project-overview.md` — product definition, goals, features, scope
  - `architecture.md` — system structure, boundaries, storage model, invariants
  - `ui-context.md` — theme, colors, typography, component conventions
  - `code-standards.md` — implementation rules and conventions
  - `ai-workflow.md` — spec-driven workflow rules
  - `progress-tracker.md` — current phase, progress, open questions
- `roadmap/` — phase-based roadmap breakdown
- `tickets/` — the backlog of implementation units (ready, in-progress, completed)

## Deploy

Deployed to Cloudflare Pages (auto-deploy on every push to `main`), with a Cloudflare
Workers endpoint powering the contact form.

## Contributing

Content changes ship via **pull request**. See [`docs/version-control.md`](docs/version-control.md)
for the full PR → merge → CI workflow.
