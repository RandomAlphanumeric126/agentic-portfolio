# Contact Form — "email send failed" (500) Fix Plan

**Date:** 2027-01-02  
**Status:** Plan ready for implementation — configuration fix, **not** a code change.  
**Area:** Cloudflare Pages / Worker contact-form email sending (`workers/form.ts`, Cloudflare Email Sending API).

---

## TL;DR

The contact form's code is correct. The live 500 error is caused by a **Cloudflare configuration gap**, not a code bug. The `EMAIL_SENDER` secret is **missing from your live Worker deployment**, so the "from" address becomes `undefined` and Cloudflare rejects the email. The fix is two actions in the Cloudflare dashboard.

> **Why it's a config issue:** The worker ran to completion and returned `HTTP/3 500` with the JSON body `{"status":"error","message":"email send failed","httpStatus":500}`. A 500 response from the Worker means the code executed and the `send()` step failed — the data reached Cloudflare, but the sender setup is incomplete. Your 17 unit tests already pass because they mock a perfect `env`; the live site uses the real (incomplete) config.

---

## How the email actually gets sent

The worker uses **Cloudflare's Email Sending API (Beta)** — **not** SMTP, Mailgun, Resend, or AWS SES. This is Cloudflare's first-party email feature with no third-party wiring.

In [`workers/form.ts`](workers/form.ts), the `handleContact` function builds an email and calls `send()`:

```ts
const send = (env.EMAIL as SendEmail).send.bind(env.EMAIL as SendEmail); // line 137
const message: EmailMessageBuilder = {
  from: env.EMAIL_SENDER,   // line 139  ← required, NO fallback
  to: env.EMAIL_DESTINATION, // line 140
  replyTo: input.email,
  subject,
  text: buildTextBody(input),
  html: buildHtmlBody(input),
};
await send(message);          // line 146
```

- `env.EMAIL` = the Cloudflare Email **binding** that provides `send()`.
- `env.EMAIL_SENDER` = the **from** sender address (a private **secret**, read at line 139, **no fallback**).
- `env.EMAIL_DESTINATION` = the **to** address (read at line 140).

If `send()` throws or rejects for **any** reason, the `catch` block at lines 147–151 returns your exact error:

```ts
} catch (sendErr) {
  return err(`email send failed`, 500);  // line 150
}
```

So the generic message just means "something in the `send()` step failed." Once we fix the config, the success path at line 153 (`{ status: "success", subject, httpStatus: 200 }`) will fire.

---

## Required runtime config (verify in Cloudflare)

The Cloudflare dashboard is the **source of truth** — a local `.env` value is **not** the same as the deployed secret.

| Runtime variable | Value used | Read by code? | Required? |
|---|---|---|---|
| `EMAIL_SENDER` | `phnx1is@proton.me` | line 139 (`from`) | **YES** — this is the broken one |
| `EMAIL_DESTINATION` | `contact@jon.blue` | line 140 (`to`) | Yes (active, correct) |
| `EMAIL` binding | — | line 137 | Yes (attached via wrangler) |

**Dead variables (safe to remove — the code never reads them):**

| Variable | Value in dashboard | Note |
|---|---|---|
| `SMTP_USER` | `smtp-user` | leftover from a planned SMTP gateway |
| `SMTP_PASSWORD` | `smtp-password` | leftover from a planned SMTP gateway |
| `AWS_SES_REGION` | `us-east-1` | leftover from a planned AWS SES gateway |

---

## Root cause (confirmed)

The `EMAIL_SENDER` secret is **absent** from your live Worker's runtime variables/secrets. Since line 139 reads `from: env.EMAIL_SENDER` with no fallback, a missing secret makes `from` = `undefined`. Cloudflare's Email API requires a valid sender, so it rejects the message and the `catch` returns 500.

---

## Fix plan (step-by-step)

> **Time:** ~10 minutes. **Cost:** free. **No code edits required.** All changes are in the Cloudflare dashboard (and optionally `wrangler.toml`).

### Part A — Add the missing `EMAIL_SENDER` secret (the core fix)

1. Log in to **Cloudflare** → **Workers & Pages** → open your `form` worker.
2. Go to **Variables & Secrets** (sometimes under a **Settings** or **Variables** tab).
3. Click **Edit variables** → **Add variable**.
4. Name: `EMAIL_SENDER`  ·  Value: `phnx1is@proton.me`
5. Save.
6. **Re-deploy** the Worker so the secret attaches (the no-code Pages Connector auto-rebuilds on `main` via `npx wrangler deploy`, or you can manually re-deploy).

### Part B — Verify the sender (if A alone doesn't fix it)

1. Go to **Emails** → **Senders** (dashboard).
2. Confirm `phnx1is@proton.me` is listed **and verified**. If it's pending or missing, follow the verification flow to verify it.
3. Re-test the form.

### Part C — (Optional) Clean up dead variables

Since the code never reads them, and you confirmed AWS SES / SMTP aren't used, you can remove:
- `SMTP_USER`, `SMTP_PASSWORD`, `AWS_SES_REGION` from the Worker's **Variables & Secrets** (dashboard), **or**
- their `[vars]` / `[secrets]` entries in [`wrangler.toml`](wrangler.toml) lines 42–44.

Keep `EMAIL_DESTINATION` — it IS used at line 140.

### Part D — (Optional) Smoke test to confirm the fix worked

1. Open the live contact page → **DevTools → Network** tab.
2. Submit the form. Find the `/api/contact` request.
3. **Success** = `200` status + body `{"status":"success","subject":"…reaching out","httpStatus":200}` → the form shows **"Thanks! We'll be in touch."**
4. **Still failing** = the 500 returns; check `sendErr.code` or Cloudflare **Emails → Diagnostics** for the exact sender verdict.

---

## If the fix does NOT resolve it (fallback candidates)

Ranked by likelihood:

1. **Sender not verified** (Part B) — the most common second cause. Beta requires the `from` domain to be verified.
2. **`EMAIL` binding not attached** to the deployed Worker — check that the `[[send_email]]` binding exists (wrangler.toml lines 55–56). If `env.EMAIL` is undefined, `.send.bind` throws at line 137.
3. **`compatibility_date` too old** for the Email API — `2024-10-23` at wrangler.toml line 18. Usually fine; bump it if needed.

---

## (Optional, later) Improve the error detail

The `catch` at lines 147–151 maps **every** `send()` failure to the same generic `email send failed` message. Because Email errors carry a `.code` (e.g. `E_SENDER_DOMAIN_NOT_AVAILABLE`), a small future enhancement is to branch on `sendErr.code` and surface a specific message + status — this is documented as a planned "expansion seam" in the code comment at line 148. **Not required to fix the current bug.**

```ts
// Example future shape (do now, or defer):
} catch (sendErr: any) {
  const code = sendErr?.code ?? "send_error";
  return err(code, 500);
}
```

---

## Quick reference: key files & lines

| File | Line(s) | Purpose |
|---|---|---|
| `workers/form.ts` | 137 | reads `env.EMAIL` binding → `.send` |
| `workers/form.ts` | 139 | reads `env.EMAIL_SENDER` (`from`, **required, no fallback**) |
| `workers/form.ts` | 140 | reads `env.EMAIL_DESTINATION` (`to`) |
| `workers/form.ts` | 146 | `await send(message)` |
| `workers/form.ts` | 147–151 | `catch` → returns the 500 |
| `wrangler.toml` | 41 | `EMAIL_DESTINATION = "contact@jon.blue"` |
| `wrangler.toml` | 55–56 | `[[send_email]] name = "EMAIL"` binding |
| `wrangler.toml` | 42–44 | dead `SMTP_*` / `AWS_SES_REGION` vars (safe to remove) |

---

## What was checked

- Root-cause debug of the worker's `send()` path.
- Full read of `workers/form.ts` (the `Env` interface at lines 46–50 and `handleContact` at lines 115–154).
- `wrangler.toml` bindings, `[vars]`, `[secrets]`.
- Cloudflare runtime variables/secrets (confirmed `EMAIL_SENDER` missing).
- `grep` of `src/` + `workers/` for `SMTP_USER`, `SMTP_PASSWORD`, `AWS_SES_REGION` → **0 live references** (config-only leftovers).
- CI (`.github/workflows/ci.yml`) — confirmed it **never deploys** the Worker or injects secrets.
