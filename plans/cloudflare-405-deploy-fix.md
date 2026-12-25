# Fix: 405 on visiting the deployed site

## Problem
The deploy succeeds, but visiting the page returns **405 (Method Not Allowed)**.

## Root Cause
`.github/workflows/deploy.yml` runs `npx wrangler deploy` → the **Cloudflare Worker** command
(`wrangler.toml` line 17: `main = "workers/form.ts"`).

The Worker's `fetch` returns **405 for every non-POST request**:
```js
// workers/form.ts:84
if (request.method !== "POST") {
  return json({ status: "error", message: "method not allowed", httpStatus: 405 });
}
```
A browser GET to the home page hits the form Worker and gets 405. The static Vite bundle
(`dist/`) is never deployed.

## Model (per context/architecture.md)
- **Pages** (main site): static Vite bundle `dist/` → `agentic-portfolio.pages.dev/*`
- **Worker** (API): `workers/form.ts` → `/api/contact` POST endpoint

## Fix (recommended — Option A)
Make `deploy.yml` use `wrangler pages deploy` to publish the static bundle. Target: `.github/workflows/deploy.yml`.

```yaml
- uses: cloudflare/wrangler-action@v2
  with:
    node-version: 22
    command: pages deploy
    project-name: agentic-portfolio
    directory: dist
```

Note: `wrangler pages deploy [directory]` requires `CLOUDFLARE_API_TOKEN` in CI (local runs prompt interactively;
`--dry-run` is unsupported for the pages subcommand). The `cloudflare/wrangler-action@v2` input maps to `--project-name`
and `--directory` (not `--project`/`--out-dir`).

## Option B (keep Worker)
If the intent was to deploy the Worker, keep `command: deploy` but the home page still returns 405 — you'd need a
GET handler that serves the bundle. Not the Pages model, so **not recommended**.

## Verification
1. Confirm `dist/` contains `index.html` + `assets/` (build already green).
2. Push to `main`; the workflow deploys the Pages static site.
3. GET the home page → should render (200).
4. `wrangler pages project list` / `wrangler deployment list --project agentic-portfolio` to confirm the deployment.
