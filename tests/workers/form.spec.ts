import { describe, expect, it } from "vitest";

import type { ContactResponse } from "../../workers/form";
import { handleContact } from "../../workers/form";
import defaultWorker from "../../workers/form";

// Worker /api/contact Suite (Phase 7, make `handleContact` real).
//
// `workers/form.ts` is now the real boundary: it parses + validates the JSON body via the shared,
// pure, tested module `src/form/validation.ts` and deterministically derives the triage `subject`.
// Node env (no DOM) — `Request`/`Response` are real globals in Node 18+ and in Cloudflare Workers, so
// the real globals are exercised directly. `as const` keeps the status union literal in assertions.
//
// The contract (context/code-standards.md §5):
//   success (valid body)        -> 200, { status: "success", subject, httpStatus }
//   malformed / non-object JSON -> 400, { status: "error", message, httpStatus }
//   invalid payload             -> 400, { status: "error", message, httpStatus }
//   non-POST                    -> 405, { status: "error", message, httpStatus }

/** A valid inbound payload: name, email (real address), message all present. */
const validPayload = {
  name: "Jane Doe",
  email: "jane@example.com",
  message: "Let's build something.",
};
/** The deterministic subject the Worker derives from `validPayload`. */
const validSubject = "Contact: Jane Doe";

function buildRequest(body: unknown, method = "POST"): Request {
  return new Request("http://localhost/api/contact", {
    method,
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

describe("handleContact — valid payload -> 200 success with deterministic subject", () => {
  it("returns a 200 success contract carrying the derived subject", async () => {
    const response = await handleContact(buildRequest(validPayload));
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(200);
    expect(data.httpStatus).toBe(200);
    expect(data.status).toBe("success");
    expect(data.subject).toBe(validSubject);
  });

  it("derives the explicit `subject` branch with highest priority", async () => {
    const response = await handleContact(
      buildRequest({
        name: "A",
        email: "a@b.com",
        message: "m",
        subject: "Portfolio Inquiry",
      }),
    );
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(200);
    expect(data.status).toBe("success");
    expect(data.subject).toBe("Portfolio Inquiry");
  });

  it("is idempotent: identical input yields identical subject", async () => {
    const respA = await handleContact(buildRequest(validPayload));
    const respB = await handleContact(buildRequest(validPayload));
    const a = ((await respA.json()) as ContactResponse).subject;
    const b = ((await respB.json()) as ContactResponse).subject;

    expect(a).toBe(b);
    expect(a).toBe(validSubject);
  });
});

describe("handleContact — malformed JSON -> 400 (typed, never throws)", () => {
  it("returns a 400 error for malformed JSON body", async () => {
    const response = await handleContact(buildRequest("{ not: valid json ,"));
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.httpStatus).toBe(400);
    expect(data.status).toBe("error");
    expect(data.message).toBe("malformed JSON");
  });

  it("returns a 400 for an empty string body", async () => {
    const response = await handleContact(buildRequest(""));
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
  });

  it("returns a 400 for a JSON value that is not an object (e.g. a number)", async () => {
    const response = await handleContact(buildRequest("42"));
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
  });
});

describe("handleContact — invalid payload (valid JSON, missing/empty required field) -> 400", () => {
  it("returns a 400 when `name` is missing", async () => {
    const response = await handleContact(
      buildRequest({ email: "a@b.com", message: "m" }),
    );
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
    expect(data.message).toBe("name is required");
  });

  it("returns a 400 for a whitespace-only `email` (treated as empty)", async () => {
    const response = await handleContact(
      buildRequest({ name: "A", email: "   ", message: "m" }),
    );
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.message).toBe("email must not be empty");
  });

  it("returns a 400 for an email that is present but not a valid address", async () => {
    const response = await handleContact(
      buildRequest({ name: "A", email: "not-an-email", message: "m" }),
    );
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(400);
    expect(data.message).toBe("email is not a valid address");
  });
});

describe("default.fetch — dispatch by HTTP method", () => {
  it("POSTs to handleContact (200 on a valid body)", async () => {
    const response = await defaultWorker.fetch(
      buildRequest(validPayload, "POST"),
    );
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(200);
    expect(data.status).toBe("success");
    expect(data.subject).toBe(validSubject);
  });

  it("returns 405 for any non-POST (e.g. GET)", async () => {
    const getReq = new Request("http://localhost/api/contact", {
      method: "GET",
    });
    const response = await defaultWorker.fetch(getReq);
    const data = (await response.json()) as ContactResponse;

    expect(response.status).toBe(405);
    expect(data.httpStatus).toBe(405);
    expect(data.status).toBe("error");
    expect(data.message).toBe("method not allowed");
  });
});
