import { describe, expect, it } from "vitest";

import { attachFormSubmit } from "../../src/components/contact/contact";

// Phase 6/8 — Contact form wiring: attachFormSubmit registers the `submit` listener on the form
// root, collects the four field values by their `#contact-*` ids (NOT `#contact-subject`; the
// Worker derives the subject), and forwards the payload to submitContact. The client owns
// validation + the is-<state> class toggling + single dynamic status element; this suite asserts
// the listener is attached (stable identity / removable) and that the wiring queries the four
// field ids. Pure-logic / node env (no DOM), so FakeForm is a tiny recorder.

/** Minimal DOMTokenList stand-in: `toggle(name, force?)` semantics matching the real API. */
class FakeClassList {
  set = new Set<string>();
  toggle(name: string, force?: boolean) {
    const shouldAdd = force === undefined ? !this.set.has(name) : force;
    if (shouldAdd) this.set.add(name);
    else this.set.delete(name);
  }
  contains(name: string) {
    return this.set.has(name);
  }
  add(...names: string[]) {
    names.forEach((n) => this.set.add(n));
  }
  remove(...names: string[]) {
    names.forEach((n) => this.set.delete(n));
  }
}

type Listener = (event: SubmitEvent) => void;

/**
 * A minimal <form> stand-in: records `submit` listeners + the selectors it is queried with, and
 * a working classList so the real submitContact -> applyState path (classList.toggle) runs.
 */
interface FakeForm {
  classList: FakeClassList;
  addEventListener: (type: string, fn: Listener) => void;
  removeEventListener: (type: string, fn: Listener) => void;
  querySelector: (sel: string) => unknown;
}

function makeForm(): FakeForm & { listeners: Listener[]; queried: string[] } {
  const listeners: Listener[] = [];
  const queried: string[] = [];
  return {
    classList: new FakeClassList(),
    listeners,
    queried,
    addEventListener(type: string, fn: Listener) {
      if (type === "submit") listeners.push(fn);
    },
    removeEventListener(type: string, fn: Listener) {
      if (type === "submit") {
        const i = listeners.indexOf(fn);
        if (i !== -1) listeners.splice(i, 1);
      }
    },
    querySelector(sel: string) {
      queried.push(sel);
      return null;
    },
  };
}

describe("attachFormSubmit — wires the Contact form to submitContact", () => {
  it("registers a submit listener that calls preventDefault on fire", () => {
    const form = makeForm();
    attachFormSubmit(form as unknown as HTMLFormElement);

    expect(form.listeners).toHaveLength(1);

    let prevented = false;
    const fn = form.listeners[0] as Listener;
    fn({ preventDefault: () => (prevented = true) } as unknown as SubmitEvent);

    expect(prevented).toBe(true);
    expect(form.listeners).toHaveLength(1); // listener stays attached after firing
  });

  it("collects the four field values by querying the #contact-* ids (NOT #contact-subject)", () => {
    const form = makeForm();
    attachFormSubmit(form as unknown as HTMLFormElement);

    let count = 0;
    (form.listeners[0] as Listener)({
      preventDefault: () => {
        count += 1;
      },
    } as unknown as SubmitEvent);

    expect(count).toBe(1);
    // attachFormSubmit queries the four field ids by their #contact-* id (no subject).
    expect(form.queried).toContain("#contact-name");
    expect(form.queried).toContain("#contact-email");
    expect(form.queried).toContain("#contact-phone");
    expect(form.queried).toContain("#contact-message");
    expect(form.queried).not.toContain("#contact-subject");
  });

  it("registers exactly one submit listener after a single attach", () => {
    const form = makeForm();
    attachFormSubmit(form as unknown as HTMLFormElement);

    expect(form.listeners).toHaveLength(1);
  });

  it("allows the wired listener to be removed (teardown)", () => {
    const form = makeForm();
    attachFormSubmit(form as unknown as HTMLFormElement);
    const fn = form.listeners[0] as Listener;

    form.removeEventListener("submit", fn);

    expect(form.listeners).toHaveLength(0);
  });
});
