import "./contact.css";
import { submitContact } from "../../form/form-client";
import type { ContactInput } from "../../form/validation";

/**
 * Contact section — Phase 5 (static markup + form states, co-located with src/components/contact/contact.css).
 *
 * Phase 6 adds the form's JS/Worker: it will POST to `/api/contact` and toggle the three
 * state classes carried by the `<form>` root (`is-loading` / `is-success` / `is-error`). Here the
 * form is emitted statically with those classes present (CSS reads them to drive the visuals), the
 * field grid is laid out per the roadmap, and the success/error status regions are pre-marked so
 * the JS layer only has to flip classes later. No project data is touched (the form is static
 * markup for v1) — only structural / layout / a11y concerns live here.
 *
 * @returns the Contact section DOM.
 */
export function mount(): HTMLElement {
  const section = document.createElement("section");
  section.id = "contact";
  section.setAttribute("aria-labelledby", "contact-title");
  section.classList.add("c-contact");

  const title = document.createElement("h2");
  title.id = "contact-title";
  title.classList.add("c-contact__title");
  title.textContent = "Get in Touch";

  const inner = document.createElement("div");
  inner.classList.add("c-contact__inner");

  // Form root carries the three state classes (Phase 6 JS toggles them; Worker is the source of truth).
  const form = document.createElement("form");
  form.classList.add("c-form", "is-loading", "is-success", "is-error");
  form.setAttribute("role", "form");
  // TODO Phase 6: JS toggles is-loading/is-success/is-error; Worker is the source of truth.

  // --- Fields (stacked labels; 2-col grid at desktop: Name|Email, Subject, Message) ---
  const grid = document.createElement("div");
  grid.classList.add("c-form__fields");

  const nameField = createField({
    id: "contact-name",
    label: "Name",
    type: "text",
    placeholder: "Jane Doe",
    name: "name",
  });
  const emailField = createField({
    id: "contact-email",
    label: "Email",
    type: "email",
    placeholder: "jane@example.com",
    name: "email",
  });
  const subjectField = createField({
    id: "contact-subject",
    label: "Subject",
    type: "text",
    placeholder: "Project inquiry",
    name: "subject",
  });
  const messageField = createTextAreaField({
    id: "contact-message",
    label: "Message",
    placeholder: "Tell us about your project…",
    name: "message",
    rows: 5,
  });

  grid.append(nameField, emailField, subjectField, messageField);
  form.append(grid);

  // --- Status region (Phase 6 flips is-success / is-error to reveal the right copy) ---
  // Carries a loading indicator + success + error copies; CSS shows exactly one per state root.
  const status = document.createElement("div");
  status.classList.add("c-form__status");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  const loader = document.createElement("span");
  loader.classList.add("c-form__status-loader");
  loader.setAttribute("aria-hidden", "true");

  const statusMessage = document.createElement("p");
  statusMessage.classList.add("c-form__status-text");
  statusMessage.classList.add("c-form__status-text--success");
  statusMessage.id = "contact-status-text";
  statusMessage.setAttribute("aria-hidden", "true");
  statusMessage.textContent = "Thanks! We'll be in touch.";

  // Placeholder success region for is-error; hidden when the form is not in the error state.
  const statusError = document.createElement("p");
  statusError.classList.add("c-form__status-text");
  statusError.classList.add("c-form__status-text--error");
  statusError.id = "contact-status-error";
  statusError.setAttribute("aria-hidden", "true");
  statusError.textContent = "Something went wrong.";

  status.append(loader, statusMessage, statusError);
  form.append(status);

  // --- Submit CTA (accent, text-on-accent) ---
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.classList.add("c-form__cta", "c-form__cta--primary");
  submit.textContent = "Send Message";
  submit.setAttribute("aria-label", "Send your message to Jon");

  form.append(submit);
  inner.append(title, form);
  section.append(inner);

  // Phase 6: wire the static form to the Workers client. The client owns validation + the
  // three is-<state> class toggling; we only collect the values + attach the submit listener.
  attachFormSubmit(form);

  return section;
}

/** Field builder for a single `<label>` + `<input>` stack. */
interface FieldOpts {
  id: string;
  label: string;
  type: "text" | "email" | "tel";
  placeholder: string;
  name: string;
}

/**
 * Build one stacked field: a `<label>` (stacked above the input), the `<input>`, plus the
 * `aria-invalid` / `aria-describedby` hooks Phase 6 will toggle. The `aria-describedby` points at
 * the status region so an error message becomes reachable to assistive tech. Inputs are ≥44px
 * touch targets (HTML `min-height` attribute hook for the Phase 6 DOM contract).
 *
 * @param opts the field options (id, label, input type, placeholder, name).
 * @returns the `.c-field` wrapper.
 */
function createField(opts: FieldOpts): HTMLElement {
  const field = document.createElement("div");
  field.classList.add("c-field");

  const label = document.createElement("label");
  label.classList.add("c-field__label");
  label.htmlFor = opts.id;
  label.textContent = opts.label;

  const input = document.createElement("input");
  input.id = opts.id;
  input.type = opts.type;
  input.name = opts.name;
  input.placeholder = opts.placeholder;
  input.classList.add("c-input");
  input.setAttribute("min-height", "44px");
  input.setAttribute("aria-required", "true");
  input.setAttribute("aria-invalid", "false");
  input.setAttribute("aria-describedby", "contact-status");

  label.append(input);
  field.append(label, input);

  return field;
}

/**
 * Wire the Contact `<form>` root to the Workers client (Phase 6).
 *
 * A single, self-contained export so the wiring is unit-testable: it registers the `submit`
 * listener on the passed `<form>`, collects the four field values by their ids, builds the JSON
 * payload, and hands it to `submitContact` (which owns client-side validation via
 * `parseContactJSON` and the is-loading/is-success/is-error class toggling). No validation
 * state-mapping lives here — the client owns it. `mount()` calls this after the form is built.
 *
 * @param form the `<form class="c-form">` root carrying the is-* state classes.
 */
export function attachFormSubmit(form: HTMLFormElement): void {
  const add = typeof form.addEventListener === "function";
  if (add) {
    form.addEventListener("submit", (event: SubmitEvent) => {
      event.preventDefault();
      const data: ContactInput = {
        name: field(form, "contact-name"),
        email: field(form, "contact-email"),
        subject: field(form, "contact-subject"),
        message: field(form, "contact-message"),
      };
      submitContact(form, data);
    });
  }
}

/** Read a single field's value by its DOM id (`#contact-name` etc.); empty when absent. */
function field(form: HTMLFormElement, id: string): string {
  const el = form.querySelector(`#${id}`);
  return (el as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "";
}

/** Field builder for the stacked `<label>` + `<textarea>` Message row. */
interface TextAreaOpts {
  id: string;
  label: string;
  placeholder: string;
  name: string;
  rows: number;
}

/**
 * Build the stacked Message field: a `<label>` + `<textarea>`, mirroring `createField` but for a
 * multi-line input, with the same `aria-invalid` / `aria-describedby` hooks for Phase 6.
 *
 * @param opts the text-area options (id, label, placeholder, name, rows).
 * @returns the `.c-field` wrapper.
 */
function createTextAreaField(opts: TextAreaOpts): HTMLElement {
  const field = document.createElement("div");
  field.classList.add("c-field");

  const label = document.createElement("label");
  label.classList.add("c-field__label");
  label.htmlFor = opts.id;
  label.textContent = opts.label;

  const input = document.createElement("textarea");
  input.id = opts.id;
  input.name = opts.name;
  input.placeholder = opts.placeholder;
  input.rows = opts.rows;
  input.classList.add("c-input");
  input.setAttribute("min-height", "44px");
  input.setAttribute("aria-required", "true");
  input.setAttribute("aria-invalid", "false");
  input.setAttribute("aria-describedby", "contact-status");

  label.append(input);
  field.append(label, input);

  return field;
}
