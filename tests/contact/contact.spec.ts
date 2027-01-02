import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { mount } from "../../src/components/contact/contact";

// Phase 5 render contract for the Contact section: markup + form-state structure only.
// The form root statically carries the three state classes; fields use stacked labels, the
// grid lays out 2 columns at desktop, inputs are ≥44px targets, and success/error status regions
// are pre-marked. JS/Worker (Phase 6) only flip the class — this suite asserts the DOM contract
// Phase 5 emits. run against src/components/contact/contact.ts.

// `mount()` builds DOM with `document.createElement`, so tests need a DOM. jsdom is not
// installed on the rail, so a minimal, self-contained DOM shim is registered on the global
// `document` before each test and torn down after. Kept tiny: just what `mount` + the queries use.

class MiniClassList extends Array<string> {
  add(...classes: string[]) {
    for (const c of classes) if (!this.includes(c)) this.push(c);
  }
  remove(...classes: string[]) {
    for (const c of classes) {
      const i = this.indexOf(c);
      if (i !== -1) this.splice(i, 1);
    }
  }
}

interface MiniNode {
  tagName: string;
  classList: MiniClassList;
  attributes: Record<string, string>;
  children: MiniNode[];
  parent: MiniNode | null;
  id: string;
  textContent: string;
  setAttribute: (name: string, value: string) => void;
  getAttribute: (name: string) => string | null;
  append: (...children: MiniNode[]) => void;
}

function makeNode(tag: string): MiniNode {
  const classList = new MiniClassList();
  const node: MiniNode = {
    // `tagName` mirrors the DOM: HTML tag names are uppercase (e.g. `SECTION`, `FORM`, `INPUT`).
    tagName: tag.toUpperCase(),
    classList,
    attributes: {},
    children: [],
    parent: null,
    id: "",
    textContent: "",
    setAttribute(name: string, value: string) {
      this.attributes[name] = value;
    },
    getAttribute(name: string) {
      return this.attributes[name] ?? null;
    },
    append(...children: MiniNode[]) {
      for (const child of children) {
        child.parent = this;
        this.children.push(child);
      }
    },
  };
  // `id` reflects to `attributes.id` (mirrors a real element's id/setAttribute split).
  Object.defineProperty(node, "id", {
    configurable: true,
    get() {
      return this.attributes.id ?? "";
    },
    set(value: string) {
      this.attributes.id = value;
    },
  });
  return node;
}

let doc: {
  body: MiniNode;
  createElement: (tag: string) => MiniNode;
  querySelectorAll: (sel: string) => MiniNode[];
  querySelector: (sel: string) => MiniNode | null;
};

function parseSelector(sel: string): {
  tag: string;
  id: string;
  cls: string[];
} {
  const tag = sel.replace(/[#.].*$/, "").toUpperCase() || "*";
  const id = /#([\w-]+)/.exec(sel)?.[1] ?? "";
  const cls = matchAll(sel, /\.([\w-]+)/g).map((c) => c.slice(1));
  return { tag, id, cls };
}

function matchAll(str: string, re: RegExp): string[] {
  const out: string[] = [];
  const tmp = new RegExp(
    re.source,
    re.flags.includes("g") ? re.flags : re.flags + "g",
  );
  let m: RegExpExecArray | null;
  while ((m = tmp.exec(str)) !== null) out.push(m[0]);
  return out;
}

function matchEl(node: MiniNode, sel: string): boolean {
  const { tag, id, cls } = parseSelector(sel);
  if (tag !== "*" && node.tagName.toUpperCase() !== tag) return false;
  if (id && node.attributes.id !== id) return false;
  return cls.every((c) => node.classList.includes(c));
}

function installDom(): void {
  const body = makeNode("body");
  const documentGlobal = {
    body,
    createElement: (tag: string) => {
      // `makeNode` yields a node with a working `append`; the element starts detached (parent null)
      // and `mount()` attaches the whole subtree by appending to its root — `body` only roots the
      // `querySelectorAll` traversal.
      const node = makeNode(tag);
      return node;
    },
    querySelectorAll: (sel: string) =>
      body.children.filter((c) => matchEl(c, sel)),
    querySelector: (sel: string) =>
      body.children.find((c) => matchEl(c, sel)) ?? null,
  };
  // Attach to the Node global shape via a cast; tests only read what they use.
  (globalThis as unknown as { document: unknown }).document = documentGlobal;
  doc = documentGlobal as unknown as {
    body: MiniNode;
    createElement: (tag: string) => MiniNode;
    querySelectorAll: (sel: string) => MiniNode[];
    querySelector: (sel: string) => MiniNode | null;
  };
}

beforeEach(() => {
  installDom();
});

afterEach(() => {
  delete (globalThis as unknown as { document?: unknown }).document;
});

// Helper: walk `mount()`'s subtree collecting nodes by tag/class predicate.
function collect(root: MiniNode, sel: string): MiniNode[] {
  const out: MiniNode[] = [];
  const walk = (node: MiniNode) => {
    if (matchEl(node, sel)) out.push(node);
    node.children.forEach(walk);
  };
  walk(root);
  return out;
}

describe("mount — section root", () => {
  it("returns a section#contact with the c-contact class", () => {
    const section = mount();
    expect(section.tagName).toBe("SECTION");
    expect(section.id).toBe("contact");
    expect(section.classList).toContain("c-contact");
  });

  it("starts in the BASE state (no is-* state active → button visible)", () => {
    const section = mount();
    const form = collect(section as MiniNode, "form").find(
      (c) => c.tagName === "FORM",
    );
    expect(form).toBeDefined();
    // The is-* classes are seeded + then cleared on mount, so none are active at base render.
    expect(form!.classList).not.toContain("is-loading");
    expect(form!.classList).not.toContain("is-success");
    expect(form!.classList).not.toContain("is-error");
  });
});

describe("mount — heading", () => {
  it("emits an h2.c-contact__title", () => {
    const section = mount();
    const title = collect(section as MiniNode, "h2").find((c) =>
      c.classList.includes("c-contact__title"),
    );
    expect(title).toBeDefined();
    expect(title!.tagName).toBe("H2");
  });
});

describe("mount — fields", () => {
  it("emits Name, Email, Phone, Message fields (NO Subject) — 4 fields (stacked labels + controls)", () => {
    const section = mount();
    const fields = collect(section as MiniNode, ".c-field");
    const controls = fields.flatMap((f) =>
      f.children.filter(
        (c) => c.tagName === "INPUT" || c.tagName === "TEXTAREA",
      ),
    );
    const labels = fields.filter((f) =>
      f.children.some((c) => c.tagName === "LABEL"),
    );
    expect(fields.length).toBe(4);
    expect(labels.length).toBe(4);
    expect(controls.length).toBe(4);
    expect(controls.some((c) => c.tagName === "INPUT")).toBe(true);
    expect(controls.some((c) => c.tagName === "TEXTAREA")).toBe(true);
  });

  it("labels each field (stacked label above its control): Name | Email | Phone | Message", () => {
    const section = mount();
    const labels = collect(section as MiniNode, ".c-field__label");
    expect(labels.length).toBe(4);
    const allText = labels.map((l) => l.textContent).join("|");
    expect(allText).toContain("Name");
    expect(allText).toContain("Email");
    expect(allText).toContain("Phone");
    expect(allText).toContain("Message");
    expect(allText).not.toContain("Subject");
  });

  it("emits a tel #contact-phone field with placeholder (555) 010-0000", () => {
    const section = mount();
    const fields = collect(section as MiniNode, ".c-field");
    const phoneInput = fields
      .flatMap((f) => f.children)
      .find(
        (c) => c.tagName === "INPUT" && c.attributes.id === "contact-phone",
      );
    expect(phoneInput).toBeDefined();
    expect((phoneInput as unknown as { type: string }).type).toBe("tel");
    expect((phoneInput as unknown as { placeholder: string }).placeholder).toBe(
      "(555) 010-0000",
    );
    // Phone is OPTIONAL → no aria-required on it.
    expect(phoneInput!.getAttribute("aria-required")).toBeNull();
  });

  it("marks Name, Email, Message as aria-required (Phone is NOT)", () => {
    const section = mount();
    const fields = collect(section as MiniNode, ".c-field");
    const byId = (id: string) =>
      fields
        .flatMap((f) => f.children)
        .find(
          (c) =>
            (c.tagName === "INPUT" || c.tagName === "TEXTAREA") &&
            c.attributes.id === id,
        );
    expect(byId("contact-name")!.getAttribute("aria-required")).toBe("true");
    expect(byId("contact-email")!.getAttribute("aria-required")).toBe("true");
    // Message is REQUIRED → it keeps `aria-required="true"` like Name/Email.
    expect(byId("contact-message")!.getAttribute("aria-required")).toBe("true");
    // Phone is OPTIONAL → no aria-required on it.
    expect(byId("contact-phone")!.getAttribute("aria-required")).toBeNull();
  });
});

describe("mount — submit CTA + status", () => {
  it("emits a .c-form__cta submit button labeled 'Send Message'", () => {
    const section = mount();
    const btn = collect(section as MiniNode, ".c-form__cta").find(
      (b) => b.tagName === "BUTTON",
    );
    expect(btn).toBeDefined();
    expect(btn!.textContent).toBe("Send Message");
  });

  it("has a SINGLE empty dynamic status element (#contact-status-text empty on load)", () => {
    const section = mount();
    const status = collect(section as MiniNode, ".c-form__status");
    expect(status.length).toBeGreaterThanOrEqual(1);
    const statusText = collect(section as MiniNode, "#contact-status-text");
    // exactly one single dynamic status element
    expect(statusText.length).toBe(1);
    expect(statusText[0].textContent).toBe("");
    // the old duplicated success/error text elements are removed
    expect(collect(section as MiniNode, "#contact-status-error").length).toBe(
      0,
    );
  });
});

describe("mount — a11y hooks", () => {
  it("gives required inputs an aria-required hook and ≥44px (min-height) targets", () => {
    const section = mount();
    const fields = collect(section as MiniNode, ".c-field");
    const controls = fields.flatMap((f) =>
      f.children.filter(
        (c) => c.tagName === "INPUT" || c.tagName === "TEXTAREA",
      ),
    );
    expect(controls.length).toBe(4);
    // Name, Email + Message are required → each keeps aria-required="true"; Phone is optional.
    const byId = (id: string) =>
      controls.find(
        (c) =>
          (c.tagName === "INPUT" || c.tagName === "TEXTAREA") &&
          c.attributes.id === id,
      );
    expect(byId("contact-name")?.getAttribute("aria-required")).toBe("true");
    expect(byId("contact-email")?.getAttribute("aria-required")).toBe("true");
    expect(byId("contact-message")?.getAttribute("aria-required")).toBe("true");
    for (const input of controls) {
      expect(input.getAttribute("aria-invalid")).toBe("false");
      expect(input.getAttribute("min-height")).toBe("44px");
    }
  });
});

describe("mount — DOM contract via querySelector", () => {
  it("exposes the section to querySelector('#contact')", () => {
    // Real usage appends the mounted subtree to the DOM; reproduce that so the section is reachable.
    const section = mount();
    doc.body.append(section);
    const found = doc.querySelectorAll("#contact");
    expect(found.length).toBeGreaterThanOrEqual(1);
    expect(found[0].id).toBe("contact");
  });
});
