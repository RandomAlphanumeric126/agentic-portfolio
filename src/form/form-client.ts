// src/form/form-client.ts — front-end Workers client for /api/contact (Phase 6).
//
// Single concern: POST the form's JSON body to the Worker route (/api/contact), show `loading`
// locally while the POST is in flight, and map the Worker's { status, message?, httpStatus }
// response to an observable form state via a pure `switch` (mapWorkerResponse): the success branch
// → is-success, everything else (the `default:`) → generic is-error. The three state classes
// (is-loading / is-success / is-error) are toggled on the <form> root by applyState.
//
// The shared Validator (src/form/validation) is reused client-side for fail-fast validation before
// POSTing; the Worker re-validates at the boundary. No email-gateway logic here (deferred to the
// Worker, Wave 4). submitContact is the thin orchestrator; the pure mapWorkerResponse is the tested
// rail.
//
// `verbatimModuleSyntax` is on, so types are imported via `import type` and values via `import`;
// no `any` — the Worker response starts `unknown` at the boundary (res.json()) and is narrowed to
// ContactResponse. One default export (submitContact); named exports for the pure helpers.

import type { ContactInput, ContactValidationResult } from "../form/validation";
import { parseContactJSON } from "../form/validation";
import type { ContactResponse } from "../../workers/form";

/**
 * The three observable form states. Co-scoped with the .is-<state> class each renders on the form
 * root: is-loading / is-success / is-error. String-literal union (no enum) per code-standards §2.
 */
export type FormState = "loading" | "success" | "error";

/** The state class a FormState renders on the form root: `is-<state>` (is-loading / is-success / is-error). */
function stateClass(state: FormState): string {
  return `is-${state}`;
}

/**
 * Map the Worker's response to an observable form state via a `switch`: success → success; the
 * `default:` (anything not success) → generic error. Pure + idempotent — the tested rail.
 *
 * @param response the Worker's { status, message?, httpStatus } response.
 * @returns the form state (loading | success | error).
 */
export function mapWorkerResponse(response: ContactResponse): FormState {
  switch (response.status) {
    case "success":
      return "success";
    default:
      return "error";
  }
}

/**
 * Toggle the three form-state classes on the form root so exactly one is active at a time.
 * The form root reads these as :root modifiers (contact.css); removing the non-active three and
 * setting the target keeps the states isolated (no stale class lingers).
 *
 * @param form the <form> root carrying the is-* state classes.
 * @param state the state to render (loading | success | error).
 */
export function applyState(form: HTMLFormElement, state: FormState): void {
  form.classList.toggle("is-loading", false);
  form.classList.toggle("is-success", false);
  form.classList.toggle("is-error", false);
  form.classList.toggle(stateClass(state), true);
}

/**
 * Submit the contact form to the Worker. Validates the body client-side (fail fast), then POSTs to
 * /api/contact, shows `loading` while in flight, and maps the response to the form state.
 *
 * @param form the <form> root carrying the is-* state classes.
 * @param data the form's JSON body (name/email/message/subject).
 */
export async function submitContact(
  form: HTMLFormElement,
  data: ContactInput,
): Promise<void> {
  // Fail fast client-side: validate before POSTing. The Worker re-validates at the boundary, but a
  // needless round-trip on bad input is avoided here. parseContactJSON coerces malformed input into
  // a typed 400 (never throws), so a partial/invalid payload is caught before the POST.
  const validation: ContactValidationResult = parseContactJSON(
    JSON.stringify(data),
  );
  if (validation.status === "error") {
    applyState(form, "error");
    return;
  }

  applyState(form, "loading");
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await res.json()) as ContactResponse;
    const state = mapWorkerResponse(payload);
    applyState(form, state);
  } catch {
    // Network / unparseable-boundary failure: map to the generic error state.
    applyState(form, "error");
  }
}

export default submitContact;
