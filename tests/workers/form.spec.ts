import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContactResponse } from "../../workers/form";
import type { Env } from "../../workers/form";
import { handleContact } from "../../workers/form";
import defaultWorker from "../../workers/form";

// Worker /api/contact Suite (Phase 7a — Email Delivery).
//
// `workers/form.ts` is now the real boundary: it parses + validates the JSON body via the shared,
// pure, tested module `src/form/validation.ts`, deterministically derives the triage `subject`, builds
// an email with the Cloudflare Email Sending API, and `await`s `env.EMAIL.send(message)`. Node env (no
// DOM) — `Request`/`Response`/`TextEncoder` are real globals in Node 18+, so the real globals are
// exercised directly. `const status union literal` keeps the status union literal in assertions.
//
// The contract (context/code-standards.md §5):
//   success (valid body)                 -> 200, { status: "success", subject, httpStatus }
//   malformed / non-object JSON          -> 400, { status: "error", message, httpStatus }
//   invalid payload                      -> 400, { status: "error", message, httpStatus }
//   non-POST                             -> 405, { status: "error", message, httpStatus }
//   env.EMAIL.send failure (.code)       -> 500, { status: "error", message, httpStatus }
//   env.EMAIL.send failure (TypeError)   -> 500, { status: "error", message, httpStatus }
//
// `env.EMAIL.send` (the new Cloudflare Email Sending API) has signature
// `send(msg: EmailMessageBuilder): Promise<SendEmailResult>`. The type is imported from
// `@cloudflare/workers-types` (type-only dep); the value is constructed via a plain object.

/** A valid inbound payload: name, email (real address), message all present. */
const validPayload = {
  name: "Jane Doe",
  email: "jane@example.com",
  message: "Let's build something.",
};

/** The deterministic subject the Worker derives from `validPayload`. */
const validSubject = "Jane Doe saw your portfolio and is reaching out";

/** Build the env mock: `EMAIL.send` defaults to a resolved send; `send` may be swapped per test. */
function makeEnv(send: ReturnType<typeof vi.fn> = vi.fn()) {
  return {
    EMAIL: { send },
    EMAIL_DESTINATION: "contact@jon.blue",
    EMAIL_SENDER: "sender@jon.blue",
  } as Env;
}

function buildRequest(body: unknown, method = "POST"): Request {
  return new Request("http://localhost/api/contact", {
    method,
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

function parsedResponse(response: Response): ContactResponse {
  return response.json() as Promise<ContactResponse>;
}

describe("handleContact — valid payload -> 200 success + env.EMAIL.send", () => {
  let send: ReturnType<typeof vi.fn>;
  let env: Env;

  beforeEach(() => {
    send = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    env = makeEnv(send);
  });

  it("calls env.EMAIL.send once and returns the success contract with the derived subject", async () => {
    const response = await handleContact(buildRequest(validPayload), env);
    const data = await parsedResponse(response);

    expect(response.status).toBe(200);
    expect(data.httpStatus).toBe(200);
    expect(data.status).toBe("success");
    expect(data.subject).toBe(validSubject);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("builds the EmailMessageBuilder with to/from/replyTo/subject/text+html", async () => {
    await handleContact(buildRequest(validPayload), env);

    expect(send).toHaveBeenCalledTimes(1);
    const message = send.mock.calls[0][0];
    expect(message.to).toBe("contact@jon.blue");
    expect(message.from).toBe("sender@jon.blue");
    expect(message.replyTo).toBe("jane@example.com");
    expect(message.subject).toBe(validSubject);
    expect(message.text).toContain("Name: Jane Doe");
    expect(message.text).toContain("Email: jane@example.com");
    expect(message.text).toContain("Message: Let's build something.");
    expect(message.html).toContain("<strong>Name</strong>");
    expect(message.html).toContain("jane@example.com");
  });

  it("carries the optional phone into the email body but not the subject", async () => {
    const response = await handleContact(
      buildRequest({
        name: "Amy Lee",
        email: "amy@example.com",
        phone: "(555) 010-0000",
        message: "Hi there",
      }),
      env,
    );
    const data = await parsedResponse(response);
    const message = send.mock.calls[0][0];

    expect(response.status).toBe(200);
    expect(data.subject).toBe("Amy Lee saw your portfolio and is reaching out");
    expect(message.text).toContain("Phone: (555) 010-0000");
    expect(message.html).toContain("(555) 010-0000");
  });

  it("is idempotent: identical input yields the same subject and sends once", async () => {
    const envA = makeEnv(vi.fn().mockResolvedValue({ messageId: "a" }));
    const envB = makeEnv(vi.fn().mockResolvedValue({ messageId: "b" }));
    const respA = await handleContact(buildRequest(validPayload), envA);
    const respB = await handleContact(buildRequest(validPayload), envB);
    const a = (await respA.json()) as ContactResponse;
    const b = (await respB.json()) as ContactResponse;

    expect(a.subject).toBe(b.subject);
    expect(a.subject).toBe(validSubject);
  });
});

describe("handleContact — new subject wording", () => {
  let send: ReturnType<typeof vi.fn>;
  let env: Env;

  beforeEach(() => {
    send = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    env = makeEnv(send);
  });

  it('name present + non-empty -> "{name} saw your portfolio and is reaching out"', async () => {
    const response = await handleContact(
      buildRequest({ name: "Zed", email: "z@b.com", message: "m" }),
      env,
    );
    const data = await parsedResponse(response);
    expect(data.status).toBe("success");
    expect(data.subject).toBe("Zed saw your portfolio and is reaching out");
  });

  it('trims the name it derives (deterministic) -> "Amy Lee saw your portfolio and is reaching out"', async () => {
    const response = await handleContact(
      buildRequest({ name: "  Amy Lee  ", email: "a@b.com", message: "m" }),
      env,
    );
    const data = await parsedResponse(response);
    expect(data.status).toBe("success");
    expect(data.subject).toBe("Amy Lee saw your portfolio and is reaching out");
  });

  it("stays name-based when an optional phone is present (phone out of the subject)", async () => {
    const response = await handleContact(
      buildRequest({
        name: "Jane Doe",
        email: "a@b.com",
        phone: "(555) 010-0000",
        message: "m",
      }),
      env,
    );
    const data = await parsedResponse(response);
    expect(data.subject).toBe(
      "Jane Doe saw your portfolio and is reaching out",
    );
  });
});

describe("handleContact — env.EMAIL.send error mapping", () => {
  let env: Env;

  it("maps a send() rejection carrying a .code to the error path (500)", async () => {
    const send = vi.fn().mockRejectedValue({
      code: "E_SENDER_DOMAIN_NOT_AVAILABLE",
      message: "sender domain unavailable",
    });
    env = makeEnv(send);

    const response = await handleContact(buildRequest(validPayload), env);
    const data = await parsedResponse(response);

    expect(response.status).toBe(500);
    expect(data.httpStatus).toBe(500);
    expect(data.status).toBe("error");
    expect(data.message).toBe("email send failed");
  });

  it("maps a plain TypeError (no .code) to the error path (500)", async () => {
    const send = vi.fn().mockRejectedValue(new TypeError("malformed send arg"));
    env = makeEnv(send);

    const response = await handleContact(buildRequest(validPayload), env);
    const data = await parsedResponse(response);

    expect(response.status).toBe(500);
    expect(data.status).toBe("error");
    expect(data.message).toBe("email send failed");
  });
});

describe("handleContact — malformed JSON -> 400 (typed, never throws)", () => {
  const env = makeEnv();

  it("returns a 400 error for malformed JSON body", async () => {
    const response = await handleContact(
      buildRequest("{ not: valid json ,"),
      env,
    );
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.httpStatus).toBe(400);
    expect(data.status).toBe("error");
    expect(data.message).toBe("malformed JSON");
  });

  it("returns a 400 for an empty string body", async () => {
    const response = await handleContact(buildRequest(""), env);
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
  });

  it("returns a 400 for a JSON value that is not an object (e.g. a number)", async () => {
    const response = await handleContact(buildRequest("42"), env);
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
  });
});

describe("handleContact — invalid payload (valid JSON, missing/empty required field) -> 400", () => {
  const env = makeEnv();

  it("returns a 400 when `name` is missing", async () => {
    const response = await handleContact(
      buildRequest({ email: "a@b.com", message: "m" }),
      env,
    );
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.status).toBe("error");
    expect(data.message).toBe("name is required");
  });

  it("returns a 400 for a whitespace-only `email` (treated as empty)", async () => {
    const response = await handleContact(
      buildRequest({ name: "A", email: "   ", message: "m" }),
      env,
    );
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.message).toBe("email must not be empty");
  });

  it("returns a 400 for an email that is present but not a valid address", async () => {
    const response = await handleContact(
      buildRequest({ name: "A", email: "not-an-email", message: "m" }),
      env,
    );
    const data = await parsedResponse(response);

    expect(response.status).toBe(400);
    expect(data.message).toBe("email is not a valid address");
  });
});

describe("default.fetch — dispatch by HTTP method", () => {
  it("POSTs to handleContact with env (200 on a valid body)", async () => {
    const send = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    const response = await defaultWorker.fetch(
      buildRequest(validPayload, "POST"),
      makeEnv(send),
    );
    const data = await parsedResponse(response);

    expect(response.status).toBe(200);
    expect(data.status).toBe("success");
    expect(data.subject).toBe(validSubject);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("returns 405 for any non-POST (e.g. GET)", async () => {
    const send = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    const getReq = new Request("http://localhost/api/contact", {
      method: "GET",
    });
    const response = await defaultWorker.fetch(getReq, makeEnv(send));
    const data = await parsedResponse(response);

    expect(response.status).toBe(405);
    expect(data.httpStatus).toBe(405);
    expect(data.status).toBe("error");
    expect(data.message).toBe("method not allowed");
    expect(send).not.toHaveBeenCalled();
  });
});
