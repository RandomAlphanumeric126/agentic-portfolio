import { describe, expect, it } from "vitest";

import type { ContactResponse, FormState } from "../../src/form/form-client";
import {
  applyState,
  mapWorkerResponse,
  showStatus,
} from "../../src/form/form-client";

// Phase 6 — Contact Form Worker client: the pure state-mapper (test-first / red -> green).
//
// `src/form/form-client.ts` maps the Worker's `{ status, message?, httpStatus }` response to a
// single observable form state via a `switch`, treating _anything not `success`_ as a generic
// `error` (the `default:` branch). This suite asserts that mapping + the class toggling that
// consumes it. Pure-logic: runs in the `node` environment (no DOM), direct calls.
//
// `as const` keeps the status union literal in the assertions below.

const statusMembers: readonly FormState[] = ["loading", "success", "error"];

describe("mapWorkerResponse — maps the Worker response to an observable form state", () => {
  it('maps status "success" to the "success" state (the success branch)', () => {
    const state = mapWorkerResponse({ status: "success", httpStatus: 200 });
    expect(state).toBe("success");
  });

  it('maps status "success" even when a success message is attached', () => {
    const state = mapWorkerResponse({
      status: "success",
      message:
        "Message received; triage subject set to " +
        "New Contact".replace(/./g, "N"),
      httpStatus: 200,
    });
    expect(state).toBe("success");
  });

  it('maps status "error" to the "error" state (the default branch — anything not success)', () => {
    const state = mapWorkerResponse({ status: "error", httpStatus: 400 });
    expect(state).toBe("error");
  });

  it("maps a 500 + error shape to the generic error state", () => {
    const state = mapWorkerResponse({ status: "error", httpStatus: 500 });
    expect(state).toBe("error");
  });

  it("yields a FormState-typed member in every case (no widening)", () => {
    const cases: ContactResponse[] = [
      { status: "success", httpStatus: 200 },
      { status: "error", httpStatus: 400 },
      { status: "error", httpStatus: 500 },
    ];
    cases.forEach((response) => {
      const state = mapWorkerResponse(response);
      expect(statusMembers).toContain(state);
    });
  });
});

describe("applyState — toggles the three form-state classes on the form root", () => {
  // A minimal DOMTokenList double-fake matching the surface applyState consumes, so the pure
  // toggler is asserted without pulling a DOM (vitest runs in the node environment).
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
  type FakeForm = { classList: FakeClassList };

  function makeForm(): FakeForm {
    return { classList: new FakeClassList() };
  }

  it("isolates the three states: exactly one is active at a time", () => {
    const form = makeForm();
    applyState(form, "loading");
    expect(form.classList.contains("is-loading")).toBe(true);
    expect(form.classList.contains("is-success")).toBe(false);
    expect(form.classList.contains("is-error")).toBe(false);

    applyState(form, "success");
    expect(form.classList.contains("is-loading")).toBe(false);
    expect(form.classList.contains("is-success")).toBe(true);
    expect(form.classList.contains("is-error")).toBe(false);

    applyState(form, "error");
    expect(form.classList.contains("is-loading")).toBe(false);
    expect(form.classList.contains("is-success")).toBe(false);
    expect(form.classList.contains("is-error")).toBe(true);
  });

  it("clears the previous state when moving between states (no stale class)", () => {
    const form = makeForm();
    applyState(form, "success");
    applyState(form, "error");
    // Only is-error should remain from the last applyState call's perspective.
    expect(form.classList.contains("is-success")).toBe(false);
    expect(form.classList.contains("is-error")).toBe(true);
    expect(form.classList.contains("is-loading")).toBe(false);
  });
});

describe("showStatus — the single dynamic status element (#contact-status-text)", () => {
  // A minimal status-element stand-in with textContent + a set-backed classList.
  class FakeStatusText {
    textContent = "";
    set = new Set<string>();
    add(cls: string) {
      this.set.add(cls);
    }
    remove(cls: string) {
      this.set.delete(cls);
    }
    contains(cls: string) {
      return this.set.has(cls);
    }
    classList = {
      toggle: (name: string, force?: boolean) => {
        const shouldAdd = force === undefined ? !this.set.has(name) : force;
        if (shouldAdd) this.set.add(name);
        else this.set.delete(name);
      },
    };
  }
  type FakeForm = {
    querySelector: (sel: string) => FakeStatusText | null;
  };
  function makeForm(): FakeForm & { status: FakeStatusText } {
    const status = new FakeStatusText();
    return {
      status,
      querySelector: (sel) => (sel === "#contact-status-text" ? status : null),
    };
  }

  it("sets the correct message text on the single dynamic element", () => {
    const form = makeForm();
    showStatus(form as unknown as HTMLFormElement, "success");
    expect(form.status.textContent).toBe("Thanks! We'll be in touch.");
    showStatus(form as unknown as HTMLFormElement, "error");
    expect(form.status.textContent).toBe("Something went wrong.");
  });

  it("adds the success color class only on success and error only on error", () => {
    const form = makeForm();

    showStatus(form as unknown as HTMLFormElement, "success");
    expect(form.status.contains("c-form__status-text--success")).toBe(true);
    expect(form.status.contains("c-form__status-text--error")).toBe(false);

    showStatus(form as unknown as HTMLFormElement, "error");
    expect(form.status.contains("c-form__status-text--error")).toBe(true);
    expect(form.status.contains("c-form__status-text--success")).toBe(false);
  });
});
