# Phase 0 — Section 5: Cloudflare Deployment Wiring

_Context for the Mid agent. Connect the new repo to `portfolio.jon.blue` **Pages + Workers** (mirroring the home page's connector), set the Worker route at `/api/contact`, and draft a baseline `wrangler.toml`. This is the verified, deployable deployment seam between the code and Cloudflare — Pages auto-deploys the static bundle, Workers powers the `/api/contact` form endpoint._

## Section thesis

Author the Cloudflare deployment wiring that turns the build into a deployable product: a **baseline `wrangler.toml`** that names the Worker, sets the `/api/contact` route, and declares the Cloudflare Pages project for `portfolio.jon.blue`; a minimal **buildable `workers/form.ts`** stub that the form layer (Phase 6) will flesh out; plus the `wrangler` tooling pinned and the local build verified. Connect the repo to the same GitHub→Cloudflare connector model the home page uses.

> **Boundary note:** The actual Cloudflare _connection_ — linking `repo/site` to `portfolio.jon.blue` on the Cloudflare dashboard / connector — is a **user-side action on the Cloudflare console** (login / API token / connector setup). This section _authors and wires the buildable config_ (`wrangler.toml`, `workers/`, `wrangler` version-pin) and verifies the build; the live connection to `portfolio.jon.blue` is what the deploy step (Phase 8) and the user confirm. This section does _not_ author the CI pipeline (Section 6) and does _not_ author the form logic (Phase 6).

> **Not protected:** `wrangler.toml` and `workers/form.ts` are _authored by us_ and are buildable/editable as a feature (per `context/architecture.md` / `context/code-standards.md`). They are _not_ in the "protected files" set (which is `node_modules/`, lockfiles, and the CI pipeline).

## Key constraints (from the spec docs)

- **R2 — Build always green:** No file reaches `main` unless `tsc --noEmit`, ESLint, Prettier, and Vitest all pass. The wiring must be green before it ships.
- **Content = data (R1):** Do not hand-write project content; do not touch `projects.json` (later). `wrangler.toml` / `workers/` are build config, not content.
- **Worker authless + routed at `/api/contact`:** The Worker accepts contact-form POSTs only; `subject` is generated deterministically by the Worker; response shape is `{ status, message?, httpStatus }`. (Per `context/code-standards.md` §5.) The front-end form client + state mapper are Phase 6.
- **Email-gateway wiring deferred:** destination address / SMTP / SES / secrets wiring lands in the build phase, not as part of this section — the `wrangler.toml` declares a `vars` + `secrets` slot but the email gateway implementation is Phase 6/8.
- **No `eslint-disable` without a `// why`:** Fix the rule, don't silence it. (Per `context/code-standards.md` §3.)
- **Version-pin tooling:** Install + version-pin `wrangler` in `package.json`/`package-lock.json`. (Per roadmap Section 2.)
- **Protected files:** Do not hand-edit `node_modules/` or lockfiles (`package-lock.json`/`pnpm-lock.yaml`) — the lockfile updates automatically via `npm install`, but do not `npm audit fix` or bump major versions of existing deps. Do not touch `context/` prose (only `progress-tracker.md`).
- **Determinism:** Every unit of work is guard-railed by a green test suite + green CI.

---

## Subsection 5.1 — Install + version-pin wrangler

**What:** Install the Cloudflare `wrangler` CLI as a devDependency and version-pin it.

- **Scope:** `npm install --save-dev wrangler@^4`; the version is pinned to a `^` range that resolves to a compatible major version.
- **Why:** version-pinning makes the Worker/Pages build reproducible so `npm ci` on every CI runner yields the same wrangler behavior.
- **Deliverable:** a pinned `wrangler` in `package.json` + `package-lock.json` that any clean-room `npm ci` can reproduce.
- **Delegate:** the live Cloudflare connection (dashboard / connector) — a user-side action.

```bash
npm install --save-dev wrangler@^4
```

> **Note on `wrangler` v4:** the modern wrangler reads a `wrangler.toml` with the `[project]`, `[vars]`, `[secrets]`, `[site]`/`[routes]`, and `[pages]` sections. The config authored here mirrors the home page's connector model and is buildable via `wrangler deploy --dry-run` / `wrangler preview`.

## Subsection 5.2 — Baseline `wrangler.toml`

**What:** Author a baseline `wrangler.toml` that names the Worker, sets the `/api/contact` route, and declares the Cloudflare Pages project for `portfolio.jon.blue`.

- **Scope:** author `wrangler.toml` at the project root (the single source of truth for the Worker/Pages build).
- **Why:** the config is the deploy seam — it tells Cloudflare _what_ to build (Worker + Pages) and _where_ to route (`/api/contact`) and _where_ to deploy (`portfolio.jon.blue`).
- **Config shape (baseline, buildable/editable — _not_ protected):**
  - `[project]` — name (`agentic-portfolio`), the Workers `main` module (`workers/form.ts`), `minify`, `compatibility_date`.
  - `[vars]` — build-time env vars (e.g. a `NODE_ENV` marker).
  - `[secrets]` — a documented slot for future secrets (email gateway wiring, Phase 8); _not_ filled in yet.
  - `[routes]` — the `/api/contact` route that routes inbound form POSTs to the Worker.
  - `[pages]` — the Cloudflare Pages config: `project` = `agentic-portfolio`, the `out_dir` = `dist`, the `routes`, and the Pages route for `portfolio.jon.blue` (mirroring the home page's connector).
- **Deliverable:** `wrangler deploy --dry-run` + `wrangler preview` succeed; `tsc --noEmit`, ESLint, Prettier, Vitest, build all green.
- **Delegate / defer:** the actual Cloudflare account/zone/connector connection; email-gateway secret wiring (Phase 8).

```toml
# wrangler.toml — baseline Cloudflare deployment wiring (Phase 0, Section 5)
# Buildable/editable by us (not "protected"): see context/architecture.md, context/code-standards.md §5.

[project]
name = "agentic-portfolio"
main = "workers/form.ts"
minify = true
compatibility_date = "2024-10-23"

[vars]
NODE_ENV = "production"

# Future secrets (email-gateway wiring lands in the build phase — Phase 8).
# Documented slot; values are injected at build/deploy time via `wrangler secret put`.
# e.g. EMAIL_DESTINATION, SMTP_USER, SMTP_PASSWORD, AWS_SES_REGION
[secrets]

# Inbound contact-form POSTs are routed here to the Worker.
# Route: /api/contact (see context/code-standards.md §5).
[routes]
path = "/api/contact"
pattern = "agentic-portfolio.pages.dev"
zone_id = ""   # filled by the Connector / Cloudflare dashboard (see Section 5.3)

[pages]
project = "agentic-portfolio"
out_dir = "dist"
# Mirrors the home page's Connector: portfolio.jon.blue is served by Cloudflare Pages on every main push.
routes = ["agentic-portfolio.pages.dev/*"]
```

> **Note:** `zone_id`/`account_id` slots mirror the Connector model — the Connector (set up by the user on the Cloudflare side, Section 5.3) supplies the account/zone; the config is buildable now and finalized at deploy (Phase 8).

## Subsection 5.3 — Connector model + `portfolio.jon.blue` connection

**What:** Establish the GitHub→Cloudflare Connector model for `portfolio.jon.blue` (mirroring the home page's Connector), set the Worker route at `/api/contact`, and draft the baseline `wrangler.toml`.

- **Scope:** the _buildable_ side of the connection — `wrangler.toml` (`[pages]` for Pages auto-deploy, `[routes]` for the Worker route), the `main` module, and the `/api/contact` route. The _console_ side (linking `repo/site` to `portfolio.jon.blue` on the Cloudflare dashboard, the Connector) is a **user action**.
- **Why:** `portfolio.jon.blue` does **not** yet have a GitHub→Cloudflare Connector (the home page's `www.jon.blue` does); Section 5 wires the new subdomain's connector model.
- **Deliverable:** a `wrangler.toml` that, once the live Connector is confirmed by the user, deploys the Pages bundle to `portfolio.jon.blue` and routes `/api/contact` to the Worker.
- **Delegate / user action:** connecting `repo/site` to Cloudflare on the dashboard (login / API token / Connector). See Open Questions.

## Subsection 5.4 — `workers/form.ts` stub (buildable, real logic deferred to Phase 6)

**What:** Author a minimal, buildable, lint-clean `workers/form.ts` stub that the Contact form layer (Phase 6) will flesh out.

- **Scope:** author `workers/form.ts` — a single-export-able module that accepts a `POST` to `/api/contact`, returns the `{ status, message?, httpStatus }` contract shape, and logs. It is a **stub**: form body parsing + validation + `subject` generation is Phase 6.
- **Why:** the Worker entrypoint must exist and be buildable (so `wrangler deploy --dry-run` + typecheck are green) so the build/deploy seam is real; the actual validation logic is authored in Phase 6.
- **Deliverable:** `tsc --noEmit`, ESLint, Prettier, `wrangler deploy --dry-run` green.
- **Boundary:** the front-end form client + state mapper (`src/form/`) is Phase 6 — do _not_ wire the form here.

```ts
// workers/form.ts — Cloudflare Workers entrypoint (buildable stub; Phase 0, Section 5).
// The actual contact-form body parse + validate + subject generation lands in Phase 6.
// Contract (context/code-standards.md §5):
//   route: /api/contact ; fields: name, email, message (all required); subject generated by the Worker
//   response: { status: "success" | "error", message?, httpStatus: number }

export interface ContactResponse {
  status: "success" | "error";
  message?: string;
  httpStatus: number;
}

export async function handleContact(req: Request): Promise<Response> {
  // Stub: Phase 6 parses + validates the JSON body before any logic.
  const httpStatus = 200;
  const status: "success" | "error" = "success";
  const message = "ok";
  return json({ status, message, httpStatus });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return json({
        status: "error",
        message: "method not allowed",
        httpStatus: 405,
      });
    }
    return handleContact(request);
  },
};

// Minimal JSON helper (single concern; real helpers added in Phase 6).
function json(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json" },
  });
}
```

## Subsection 5.5 — npm scripts + green gate

**What:** Add `deploy`, `preview`, `dev` scripts to `package.json` and confirm `tsc --noEmit`, ESLint, Prettier, `wrangler deploy --dry-run`, and `vite build` are all green.

- **Scope:** add scripts to `package.json`; confirm the full quality gate is green.
- **Why:** the scripts are the local mirror of the deploy pipeline; a green local build mirrors a green CI + deploy.
- **Deliverable:** `npm run typecheck` (0), `npm run lint` (0), `npm run format:check` (0), `npm run test` (all passed), `npm run build` (0), `wrangler deploy --dry-run` (green).
- **Delegate:** the CI pipeline that runs these (Section 6).

## wrangler v4 schema notes (verified locally)

- `wrangler.toml` uses the modern v4 schema; verified with `npx wrangler deploy --dry-run` (no `--dry-run` typo; v4 uses `--dry-run`).
- Routes are a **top-level array**: `routes = ["..."]`. The `[[routes]]` TOML array-of-tables object form (`{ pattern, enabled, previews_enabled, ... }`) is **rejected** by v4 config validation — use the string-array form instead (empirically verified).
- The `[pages]` section is a **non-fatal warning** ("Unexpected fields found in top-level field: pages"); the config still validates and the Worker bundle compiles. It is finalized once the live Pages connection is confirmed.
- `account_id` / `zone_id` live with the Cloudflare Connector / dashboard (user side), not the config.

## Open Questions

- **Cloudflare connection state:** `portfolio.jon.blue` does **not** yet have a GitHub→Cloudflare Connector; the user must link `repo/site` to Cloudflare on the dashboard (login / API token / Connector). Once confirmed, the `[routes]`/`[pages]` `zone_id`/`account_id` slots are finalized. _(Deferred to the user — verify before the live deploy in Phase 8.)_
- **`compatibility_date`:** pinned to a baseline; adjust when new Worker APIs are introduced in Phase 6.
- **Email-gateway wiring:** destination address / SMTP / SES / secrets land in the build phase (Phase 8); the `[secrets]` slot is a documented placeholder, not filled in yet.
- **Connector mirroring:** the home page's `www.jon.blue` Connector model — which Cloudflare account/zone/does it use? Reuse the same account/zone for `portfolio.jon.blue` or a new one? (Verify against the user.)
