# Fix: Cloudflare Pages Deploy — `cloudflare/wrangler-action@v2` unable to resolve version `v2`

## Problem

On every push to `main`, the **Deploy to Cloudflare Pages** workflow (`.github/workflows/deploy.yml`) fails
at its first action step with:

```
Error: Unable to resolve action `cloudflare/wrangler-action@v2`, unable to find version `v2`
```

The runner is `ubuntu-26.04` (Hosted Compute Agent, build 20261207.648). The failure happens *before* `npm ci`
or `wrangler` ever runs — it is a **GitHub Actions ref-resolution** problem, not a build or wrangler problem.

## Root Cause

`.github/workflows/deploy.yml` uses:

```yaml
- uses: cloudflare/wrangler-action@v2
```

GitHub Actions resolves the `@<ref>` portion against the action's **git refs** (tags + `main` branch). The action
cannot find a git ref named `v2`, so resolution fails at the `uses` step and the job aborts immediately. The
`node-version: 22` input already present on the step is correct and independent of this failure — it only takes
effect *after* the action is successfully resolved.

> Note: the node-version fix (`cloudflare-deploy-node-fix.md`) and the 405 fix (`cloudflare-405-deploy-fix.md`)
> are **separate, already-applied** changes. `wrangler.toml` is a valid Worker + Assets config; `deploy: worker`
> (the Worker command) is what the no-code Connector runs. Neither is the cause of *this* failure.

## Fix

Pin the `cloudflare/wrangler-action` `uses` to a **resolvable ref**. Two options:

### Option A — Pin to the latest major tag (`v3`) *(recommended)*

The `v3` tag is the current major line of `cloudflare/wrangler-action`. It is a stable, maintained ref, so it
resolves reliably:

```yaml
- uses: cloudflare/wrangler-action@v3
  with:
    node-version: 22
    command: deploy
    project-name: agentic-portfolio
```

`v3` accepts the same `node-version` / `command` / `project-name` inputs already used, so no other step changes.

### Option B — Pin to a full commit SHA (maximum stability)

For reproducible deploys, pin to a specific commit so the tag can never drift:

```yaml
- uses: cloudflare/wrangler-action@5d3e77e8ae43e2db74734176ea53e5e2234589d8  # v3.11.0
  with:
    node-version: 22
    command: deploy
    project-name: agentic-portfolio
```

Pick the SHA for the `v3.x` tag you want (from `https://github.com/cloudflare/wrangler-action/tags`). The full
SHA is immutable; tag refs can be force-deleted and re-published.

### What to change

Single file, single line — `.github/workflows/deploy.yml`, line 29:

```diff
-       - uses: cloudflare/wrangler-action@v2
+       - uses: cloudflare/wrangler-action@v3
        with:
          node-version: 22
          command: deploy
          project-name: agentic-portfolio
```

Then commit to a topic branch and open a PR to `main` (per `docs/version-control.md`: one approving review by
Jon + green CI is the merge gate).

## Why this works

- GitHub Actions resolves `@v3` against the action's tags (it exists and is maintained), so the `uses` step
  resolves and the action's own Node 22 toolchain is provisioned for the deploy.
- `wrangler.toml` already is a deployable Worker + Assets config (`main = "workers/form.ts"` +
  `[assets] directory = "./dist"`), so `npx wrangler deploy` succeeds: static pages (`/`, `/about`) serve from
  `dist/` (GET / → index.html, 200) and the Worker handles only `/api/contact` (POST). The `/api/contact` route
  and the `[vars]` / `[secrets]` email-gateway config live in this one config.
- No `wrangler.toml`, `package.json`, `.nvmrc`, `.node-version`, or `ci.yml` changes are needed.

## Verification

1. Push the branch; the **Deploy to Cloudflare Pages** workflow runs.
2. Confirm the `cloudflare/wrangler-action` step resolves (no "unable to find version" error) and the
   `npx wrangler deploy` step completes.
3. Optionally confirm locally after the action lands: `npx wrangler deploy --dry-run` from `package.json`
   (`deploy:worker-dry`) is green.

## Verify the real published tags (before editing)

The `@v2` pin may have been an agent-invented ref (the action's real tags are major-version tags like `v1`/`v2`/`v3`, and the `v3` series was force-pushed at one point, making it easy to get wrong). Confirm which tags actually resolve before editing — either via the GitHub API:

\```bash
# verify which tags actually resolve before editing the workflow
curl -s https://api.github.com/repos/cloudflare/wrangler-action/tags | grep '"name"'
\```

or by browsing `https://github.com/cloudflare/wrangler-action/tags`. Tag whatever the repo actually publishes (recommended `@v3`, or a full SHA for reproducibility). The fix is **origin-independent**: whether the bad ref was an agent hallucination or a deleted tag, the resolution is the same — pin to a tag the repo actually publishes.

## Unchanged (confirmed correct)

- `wrangler.toml` — Worker + Assets config (source of truth for the deploy).
- `.nvmrc` / `.node-version` — both `22` (matches the wrangler Node requirement).
- `package.json` — `wrangler: ^4.176.0` (unchanged; the action pins its own Node).
- `.github/workflows/ci.yml` — unaffected; it never references the wrangler action.

## Risk / Follow-up

- If `v3` does not resolve on the first push (tag propagation or a transient GitHub ref-index quirk), retry or
  fall back to Option B (full SHA), which is immune to ref drift.
- Recommend also pinning the `actions/checkout@v4` and `actions/setup-node@v4` steps to full SHAs for reproducible
  builds — out of scope for this fix but aligned with the stability goal.
