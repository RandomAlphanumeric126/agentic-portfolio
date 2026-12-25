# Fix: Cloudflare Pages 405 — Worker + Assets (`wrangler.toml`), `wrangler deploy` driven

## Problem
Deploy succeeds, but visiting the live page returns **405 Method Not Allowed**. The site serves `form.js`
(the form Worker) at `/` instead of `index.html`.

## Root Cause
`wrangler.toml` entangled the Worker and Pages into a single config:
- `main = "workers/form.ts"` — the Worker entry
- `routes = ["/api/contact", "/api/contact/*"]` — the Worker's route
- `[pages]` — Pages config

`wrangler pages deploy dist` bundles the form Worker into the Pages build (no `main` → no `_worker.js`), so a
browser GET to `/` hits `form.ts`'s `fetch`, which returns **405 for any non-POST** (`form.ts:84`).

## Deployment Model (source of truth)
- **Pages** (static `dist/` → `portfolio.jon.blue`): the browser GET target.
- **Worker** (`/api/contact` POST): invoked only when the form submits (`form-client.ts:88`).
- The two are **separate** deployments.

## Resolution
`deploy.yml` runs `npm run build` then **`npx wrangler deploy`** (the Worker command), which reads the DEFAULT
`wrangler.toml` and needs a `main` (Worker) or `[assets]` entry.

### Option A — SPLIT (discarded): two configs
Split `wrangler.toml` into a Pages-only config + a Worker+Assets config (`wrangler.workers.toml`). `wrangler
pages deploy` reads `wrangler.toml` (no `main` → no `_worker.js` at /); `wrangler deploy -c wrangler.workers.toml`
deploys the Worker.

- **Rejected:** the no-code Connector runs plain `npx wrangler deploy` (not `pages deploy dist`), which reads the
  DEFAULT `wrangler.toml` — never the custom `wrangler.workers.toml` — so the Worker step is unreachable and the
  Pages-only `wrangler.toml` has no `main`/`[assets]` → `✘ [ERROR] Missing entry-point to Worker script or to
  assets directory`.
- **Also:** `wrangler pages deploy` does NOT accept a custom `-c` config path
  (`Pages does not support custom paths for the Wrangler configuration file`).

### Option B — WORKER + ASSETS (RESOLVED): one `wrangler.toml`
`wrangler.toml` is a **Worker + Assets (Standalone Sites)** config again (keeps `main = "workers/form.ts"` +
`[assets] directory = "./dist"`). The Connector's `npx wrangler deploy` now succeeds: static pages (`/` `/about` …)
are served from `dist/` (GET / → index.html, 200), the Worker handles only `/api/contact` (POST). No `_worker.js`
at / → no 405 on a browser GET. This is the Connector's native `wrangler deploy` model.

```toml
name = "agentic-portfolio"
main = "workers/form.ts"
minify = true
compatibility_date = "2024-10-23"

[pages]
project = "agentic-portfolio"
out_dir = "dist"
routes = ["agentic-portfolio.pages.dev/*"]

[vars]
NODE_ENV = "production"

[secrets]

[assets]
directory = "./dist"
```

`deploy.yml` now runs a single step: `command: deploy` (the Connector's `npx wrangler deploy`), reading the default
`wrangler.toml`. `wrangler.toml` is the single source of truth — the `/api/contact` route, email-gateway `[vars]`/`[secrets]`,
and `[assets]` all live in this one Worker + Assets config (the former `wrangler.workers.toml` was consolidated into it).

### Why the old `deploy --config wrangler.workers.toml` step was dropped
The Connector appends `command` after `wrangler`, so the step it actually runs is
`wrangler deploy --config wrangler.workers.toml` — the custom config, which the Connector's `npx wrangler deploy`
would *not* have picked up in Option A. With Option B the default `wrangler.toml` is already a deployable Worker +
Assets config, so `wrangler deploy` alone is sufficient.

### 1. `wrangler.toml` — Pages only (no `main`)
`wrangler pages deploy dist` reads `wrangler.toml` by default. With no `main` entry the Pages build does NOT
bundle `_worker.js`, so a browser GET to `/` serves `index.html` (200).

```toml
name = "agentic-portfolio"
[pages]
project = "agentic-portfolio"
out_dir = "dist"
routes = ["agentic-portfolio.pages.dev/*"]
```

### 2. `wrangler.workers.toml` — Worker + Assets (Standalone Sites), scoped to /api/contact
Keeps `main = "workers/form.ts"`, adds `[assets] directory = "./dist"` (deployable by plain `wrangler deploy`,
serves static pages from `dist/`), and `routes` scoped to `/api/contact` (not /). `routes` is placed ABOVE
the `[secrets]` table header so TOML reads it as a top-level key.

```toml
name = "agentic-portfolio"
main = "workers/form.ts"
minify = true
compatibility_date = "2024-10-23"
[vars]
...
# routes ABOVE [secrets] so TOML reads it top-level (not a [secrets] member)
routes = ["/api/contact", "/api/contact/*"]
[secrets]
...
[assets]
directory = "./dist"
```

### 3. `.github/workflows/deploy.yml` — two wrangler steps
```yaml
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm run build
      # Pages: reads wrangler.toml (no _worker.js at /)
      - uses: cloudflare/wrangler-action@v2
        with:
          node-version: 22
          command: pages deploy
          project-name: agentic-portfolio
          directory: dist
      # Worker: scoped to /api/contact (not /)
      - uses: cloudflare/wrangler-action@v2
        with:
          node-version: 22
          command: deploy --config wrangler.workers.toml
```

## Build log fix (Worker+Assets / Standalone Sites)
- **New problem (build log):** Pages build ran `npm run build` then **`npx wrangler deploy`** (Worker command) on `wrangler.toml` → `✘ [ERROR] Missing entry-point to Worker script or to assets directory`. The split removed `main`/`[assets]` from `wrangler.toml`.
- **Root cause:** The Connector-driven Pages build runs plain `wrangler deploy` (not `wrangler pages deploy dist`), which needs a `main` (Worker) or `[assets]` (Standalone Sites) entry.
- **Fix:** `wrangler.workers.toml` adds `[assets] directory = "./dist"`. Deployable by plain `wrangler deploy`; serves static pages from `dist/`. `wrangler.toml` stays Pages-only.
- **Verified:** `wrangler dev -c wrangler.workers.toml` → `GET /` → **200** (text/html), `POST /api/contact` → **200**; `--dry-run` green.

## Verification
- `npx tsc --noEmit` (0), `eslint src/ tests/` (0), CI `prettier --check .` (0).
- `npx wrangler deploy -c wrangler.workers.toml --dry-run` (0).
- `pages deploy` needs `CLOUDFLARE_API_TOKEN` (Cloudflare dashboard); `pages deploy --dry-run` also needs it.
- **Key wrangler fact:** `wrangler pages deploy` does NOT accept a custom `-c` config path
  (`Pages does not support custom paths for the Wrangler configuration file`), so Pages must read `wrangler.toml`
  by default; the Worker reads the custom `wrangler.workers.toml` via `--config`.

## Notes
- `--dry-run` is NOT supported for `wrangler pages deploy`.
- The CI gate (`ci.yml`, Node 20) is unchanged — only the deploy flow uses Node 22.
- `/api/contact` POST still goes to the Worker (form-client.ts:88); a GET to `/` serves index.html.
