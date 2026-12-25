# Fix: Cloudflare Pages Deploy Fails on Node.js Version

## Problem
Deploy to Cloudflare Pages fails at the `npx wrangler deploy` step.

Build (`tsc && vite build`) passes. Deploy fails because:
`wrangler@4.176.0` requires **Node.js >= 22.19.0**, but the CI runner uses **Node.js v20.20.2**.

Log line: *Wrangler requires at least Node.js v22.19.0. You are using v20.20.2.*

## Root Cause
`.github/workflows/deploy.yml` uses `cloudflare/wrangler-action@v2` with no `node-version` input,
so it inherits the action's default (Node 20). The project's `.nvmrc` and `.node-version` also pin `20`.

## Impact Scope
- `CI` workflow (`ci.yml`) runs on Node 20 and is green — its gates (`tsc`, `eslint`, `prettier`,
  `vitest`, `vite build`) all pass on Node 20 and do **not** invoke wrangler. Left untouched.
- Only the **deploy** workflow needs wrangler to run on Node 22.

## Fix (recommended — Option A)
Pin Node 22 on the `cloudflare/wrangler-action` step via its `node-version` input. Target file:
`.github/workflows/deploy.yml`.

```yaml
- uses: cloudflare/wrangler-action@v2
  with:
    node-version: 22
    command: deploy
```

This is the minimal, targeted fix — the action provisions its own Node 22 toolchain for the deploy.

## Optional Follow-up (Option B)
For cross-repo consistency with the Node 22 requirement, bump `.nvmrc` and `.node-version`
from `20` → `22`. Not strictly required (the action input overrides them for the deploy only).

## Verification
1. Push the change to `main` (workflow triggers on `push` → `main`).
2. Confirm the deploy workflow completes green: `npm run build` then `npx wrangler deploy` succeed.
3. Optionally run locally: `npx wrangler deploy --dry-run` after installing Node 22.

## Notes
- The `EBADENGINE` warnings during `npm clean-install` in the build log are pre-existing and harmless
  (warnings, not errors); the new Node pin removes them anyway.
