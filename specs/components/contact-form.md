# Contact Form — Detailed Component Spec

> Phase 8 refinement of the Contact section. Expands the Phase 5–7 form model and integrates the new Cloudflare **Email Sending Workers API** so the form *delivers email* to the author's inbox.
>
> **Tense convention.** This spec describes the **desired end-state** of the refinement — the destination, not a status report. New / changed behavior is marked **NEW**, kept behavior **KEEP**, removed behavior **REMOVE**. Desired behavior reads in the subjunctive / future ("shall be", "to be", "required"). See §11 for what is deferred and §12 for non-goals.

---

## 1. Purpose & Context

The contact form is the page's only call-to-action for inbound leads. After this refinement its job is:
1. Collect a visitor's contact details (Name, Email, **optional Phone**, Message).
2. POST the payload to the Cloudflare Worker at `/api/contact`.
3. Show loading → success / error states to the visitor.
4. **Deliver the submission as an email to the author** — the missing piece; the Worker currently validates + generates a subject but does **not** yet send.

Voice: confident, sharp. The author is an AI-Native web developer; the form is a demo of craft, so it should *feel* correct end to end.

**Scope of this spec:** the field set, the submit-button / initial-load behavior, the status-message model, and the Worker's email delivery.

---

## 2. Field Model (the form UI)

The form **shall be fully columnized**: every field sits on its own full-width row, single column on **all** breakpoints. The pre-existing 2-column Name|Email / Subject grid is **REMOVE**d from the layout.

| Field | HTML control | `id` | `name` | Type | Required? | Validation |
| --- | --- | --- | --- | --- | --- | --- |
| Name | `<input>` | `#contact-name` | `name` | `text` | Yes | non-empty string (**KEEP** existing) |
| Email | `<input>` | `#contact-email` | `email` | `email` | Yes | non-empty + real address (**KEEP** existing) |
| **Phone** | `<input>` | `#contact-phone` | `phone` | `tel` | Optional | **if entered**, light format check; if absent, ignored (**NEW**) |
| Message | `<textarea>` | `#contact-message` | `message` | `text` | Yes | non-empty string (**KEEP** existing) |

**Sub — Subject field REMOVED from the form.** The on-form "Subject" field (`#contact-subject`) **shall be deleted**; the Worker generates the subject deterministically (see §4), so it is never collected on the form. The `attachFormSubmit` wiring **shall stop querying** `#contact-subject`.

### 2.1 Phone field (NEW)
- `type = "tel"`, placeholder `"555) 010-0000"`, stacked label "Phone".
- Optional (not `aria-required = true`). When a value is present, a **light** format validation runs (accepts digits, spaces, `+`, `(`, `)`, `-`, `.`) — but it is never a hard failure if the shape is unusual; the value is simply carried to the email body.
- Included in the email body.

### 2.2 Layout
- `c-form__fields` **shall become** a single-column flex/grid (one `.c-field` per row) on mobile **and** desktop — the desktop `2 × 2` grid rule **is REMOVE**d.
- Stacked labels, `min-height: 44px` targets, `:focus-visible` rings **KEEP**ed.

---

## 3. Client-side validation

Reusable across the Worker and the front-end client (the existing `src/form/validation.ts` rail).

- **Required:** Name, Email, Message. The existing `validateContact` order (name → email → message) **KEEP**ed; email validated as a real address via `isEmailAddress`. **Name + Email (and Message) are required to submit:** `submitContact` blocks the POST (fail-fast) when any is missing/empty/invalid, so a submission with an absent Name or Email never leaves the client. The HTML `required` attribute is applied to Name, Email, Message for progressive enhancement.
- **Phone (NEW):** optional. If a trimmed, non-empty value is present, a light format check (`isPhoneLike`) runs for reporting — but its failure is **non-blocking** (the submission still proceeds; the value is carried to the email). If the field is empty/absent, it is omitted from the payload and from the email body.
- **Subject (NEW):** not collected client-side.
- `submitContact` **KEEPs** its fail-fast behavior: validate the payload client-side before the POST (coerces malformed input into a typed 400); the Worker re-validates at the boundary.

---

## 4. The Cloudflare Worker — Email Delivery (the core change)

As of Nov 30, 2026: CloudFlare has added a new Workers API for sending emails. The documentation for this new API is located on the [CludFlare Docs page](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)

The Worker switches from **validate + build subject** to **validate + build + send email**, using the new Cloudflare **Email Sending Workers API** (Beta). See [`context/code-standards.md`](../context/code-standards.md#5) — the Worker is authored by us and buildable/editable as a feature.

### 4.1 API contract
- Native `send()` on a `send_email` binding (no SMTP/SES HTTP wiring, no extra third-party SDK).
- A structured `EmailMessageBuilder` **shall be used** (recommended over the legacy MIME path).
- Field mapping into the email:

| Email field | Source | Secret/var? |
| --- | --- | --- |
| `to` | `EMAIL_DESTINATION` var = `contact@jon.blue` | non-secret `[var]` |
| `from` | `EMAIL_SENDER` **secret** (sourced from `.env`; value kept out of the repo) | **secret** (private) |
| `replyTo` | the visitor's submitted `email` | (runtime) |
| `subject` | `generateSubject(input)` (Worker) — see §4.4, the subject *wording* is now defined explicitly in this spec | (runtime) |
| `text` / `html` | formatted body of Name, Email, Phone, Message | (runtime) |

- `to` stays public (`contact@jon.blue`, given out regularly, non-secret).
- `from` stays **private & secret** (private email for the verified send address) — injected via `wrangler secret put`, never in git.
- `replyTo` = the visitor's email so the author can reply directly.

### 4.2 `handleContact` flow (refined)
1. `parseContactJSON(raw)` → typed 400 on malformed/non-object JSON (**KEEP** existing).
2. `validateContact(input)` → fail-fast name → email → message, real-address email (**KEEP** existing).
3. `generateSubject(input)` → derive the inbound-email subject (wording + algorithm now **defined explicitly** in this spec — see §4.3) (**KEEP** the shared pure function, update its wording).
4. Build `EmailMessageBuilder` with `to`, `from` (from `env.EMAIL_SENDER`), `replyTo` (visitor email), `subject`, and a `text`/`html` body (Name / Email / Phone / Message).
5. `await env.EMAIL.send(message)` → on success, map to the existing `success` path; **on error**, catch the thrown `Error` (Email Service errors carry a `.code`; a malformed `send()` arg throws a plain `TypeError` without a `.code`) and map to the `error` path (see §6.3).

### 4.3 `fetch(request, env)`
- The Worker's `fetch` **gains the `env` parameter** (to reach `env.EMAIL.send`). Non-POST → 405 (**KEEP** existing).

### 4.4 Subject generation (defined by this spec)
- Because the on-form Subject field is now **removed** (§2.1) and no longer collected by the client, the Worker **generates** the subject. The pure, shared `generateSubject` in `src/form/validation.ts` is reused (not re-authored), but its **wording is changed** by this spec — the explicit-subject fallback is dropped (dead on the form path) and the remaining branches adopt the new template.
- **Purpose.** The subject is the author's inbox triage hint: it must name the visitor and read naturally. It is generated **before** `send()` so the Worker can include it in the `EmailMessageBuilder` and echo it on the JSON response. The mapping is deterministic.
- **Wordings:**

| `generateSubject` input | Emits |
| --- | --- |
| `name` present, non-empty | `"{name} saw your portfolio and is reaching out"` |
| `name` empty/missing, `email` present, non-empty | `"Someone saw your portfolio and is reaching out"` |
| `name` + `email` both missing | `"Someone saw your portfolio and is reaching out"` |

- **Algorithm:** trim `name`; if non-empty → `"{name} saw your portfolio and is reaching out"`, else → `"Someone saw your portfolio and is reaching out"`. Pure + idempotent (identical input → identical output).
- **Phone** stays **out** of the subject for this iteration (included in the email body only — see §4.1); the subject uses `name` then `email` only.
- The generated `subject` is threaded through `EmailMessageBuilder` (§4.1) **and** returned on the Worker's JSON response so the client can reflect it if desired.

---

## 5. Submit Button & Initial-Load State

### 5.1 Fix: button always visible on load
- The existing bug: `contact.ts:33` seeds the `<form>` with all three state classes (`is-loading`/`is-success`/`is-error`) and `contact.css:193` hides the CTA under `is-loading`, so on initial paint the form is "loading" and the **button is hidden**.
- **Required behavior:** the form loads in its **base** state — the button visible and ready, no success/error text shown, form not dimmed. The button is hidden **only** while a submission is in flight (under `is-loading`).
- Fix location: the `<form>` **shall start with `is-loading` cleared** on mount (the three state classes remain on the element, but only `is-loading` is active while in flight). Recommended approach: JS clears the non-active classes on mount; CSS keeps the three `is-<state>` selectors (single source of truth = the JS layer; CSS reads states).

### 5.2 Loading
- The spinner **shall be shown** only while `is-loading` is active.

---

## 6. Status Messaging (single dynamic element)

### 6.1 New model
- **One** `<p id="contact-status-text" class="c-form__status-text">` element, **empty on load** (no pre-set text).
- On submission response the client:
  1. sets `statusText.textContent` to the correct message,
  2. adds the styling class `c-form__status-text--success` (success) or `c-form__status-text--error` (error),
  3. removes the other.
- The pre-existing success + error text elements **are REMOVE**d, replaced by this single dynamic element.
- `role="status"` + `aria-live="polite"` **KEEP**ed on the parent status region (the live region).

### 6.2 Message text (KEEP as-is)
- Success: `"Thanks! We'll be in touch."`
- Error: `"Something went wrong."`

### 6.3 Error handling — keep simple, allow expansion
- The client **shall show** the single generic `.c-form__status-text--error` (the error state) for all failures: Worker POST failure **and** client-side validation failure.
- **Expansion seam (documented, not built):** the Worker's `send()` catch / `contact-status-text` text can later branch on `send()`'s `.code` (e.g. `E_SENDER_DOMAIN_NOT_AVAILABLE`) to surface a specific message. Kept open so future work can specialize without a re-architect.

---

## 7. CSS / States

- `c-form__status-text--success` (green) / `c-form__status-text--error` (red) modifier classes on `#contact-status-text` drive success / error color at the token level (no hex in components).
- `is-loading` → spinner visible, form dimmed (opacity 0.6), CTA hidden; base state (no state active) → button visible, form fully opaque, no text shown.
- `is-success` → success text shown; `is-error` → error text shown; states mutually exclusive.
- The 2-column desktop grid rule for `c-form__fields` **is REMOVE**d; `min-height: 44px` + `:focus-visible` on all controls **KEEP**ed.
- Phone field: same `.c-field` styling as the rest (single column).

---

## 8. Configuration & Secrets (`wrangler.toml`)

| Config | Value | Type | Notes |
| --- | --- | --- | --- |
| `EMAIL_DESTINATION` | `contact@jon.blue` | `[var]` (non-secret) | public destination; edit `wrangler.toml` to change |
| `EMAIL_SENDER` | from `.env` | **secret** | private verified send address (the literal value lives only in the git-ignored `.env`, never committed to GitHub); injected via `wrangler secret put EMAIL_SENDER "..."` |
| `send_email` binding | `{ "name": "EMAIL" }` | `[[send_email]]` | Cloudflare-level; future verified senders added via the **Cloudflare dashboard** (`allowed_sender_addresses`) — no code or config-file change |
| `@cloudflare/email` | — | dependency (new) | may need adding to `package.json` for TS typecheck |

> **`.env` note:** `EMAIL_SENDER` is a **private secret** — its literal value lives only in the git-ignored `.env` file at the repo root and is **never committed to GitHub**. Wrangler also injects it at deploy time via `wrangler secret put EMAIL_SENDER "..."` (Cloudflare's secret store). The `.env` file is the source-of-truth for the local `from` value; update it there (or re-run `wrangler secret put EMAIL_SENDER "..."`) when the send address changes.

---

## 9. Cross-cutting Rules

- **Invariants R1–R6** unchanged (content data-driven; build always green; mobile-first + accessible; single source of truth; no FOWT flash; render layer owns content).
- **`verbatimModuleSyntax`:** types via `import type`, values via `import`; no `any` — `env.EMAIL` starts `unknown` at the boundary, narrowed by an `EmailSendResult`/builder type.
- **One default export per module** (components/config); named exports for utils/types.
- **Email body is built by the app** (validated input), never hand-authored markup.
- **No runtime auth**; access = the GitHub repo.
- **Build always green:** `tsc --noEmit`, ESLint, Prettier, Vitest.

---

## 10. Tests

- **`src/form/validation.ts`:** add phone (optional + light format if entered) coverage; keep name/email/message required + real-address; **rewrite `generateSubject` tests to the new wording** (`{name} saw your portfolio and is reaching out` / `Someone saw your portfolio and is reaching out`, name-then-email fallback, no explicit-subject branch).
- **`workers/form.ts`:** new suite asserting `EmailMessageBuilder` construction (`to`/`from`/`replyTo`/`subject`/`text`+`html`), success → `env.EMAIL.send`, and error mapping (`.code` → error, `TypeError` → error, 405 for non-POST, 400 for malformed/invalid).
- **`src/form/form-client.ts`:** `applyState`/`mapWorkerResponse` extended for the single dynamic status element (`textContent` + `c-form__status-text--success`/`c-form__status-text--error`); success + error mapping; loading while in flight.
- **`src/components/contact/contact.ts`:** `mount()` renders 4 fields (no Subject), single empty status `<p>`, button visible on load; `attachFormSubmit` collects the four field ids (`#contact-name`, `#contact-email`, `#contact-phone`, `#contact-message`, **not** `#contact-subject`).
- Existing `tests/contact/contact.spec.ts` + `tests/contact/form-wiring.spec.ts` updated for the field set + single-message model.

---

## 11. Deferred / Expansion

- Future verified senders via the Cloudflare dashboard `allowed_sender_addresses`.
- Strict phone-format validation or multiple phone fields (future).
- Specialized error messages keyed on `send()` `.code` (expansion seam, §6.3).
- An `html` body: start with a simple `text` body, then add richer `html` once verified.

---

## 12. Non-globals (for this spec)

- Scope is local, not global: form-state styling lives in `#contact` (`.c-form`), so no global `.is-loading`/`.is-success`/`.is-error` classes leak into other sections. CSS remains local; JS remains the single source of truth for state classes.
- No global CSS reset or global theme mutation from the form; the form consumes existing tokens (§7).
- No global JS mutation: `submitContact` / `applyState` are module-scoped; state toggling is isolated to the form root.

---
