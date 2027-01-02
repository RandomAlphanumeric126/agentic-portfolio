import { describe, expect, it } from "vitest";
import type { ContactInput, Status } from "../../src/form/validation";
import {
  parseContactJSON,
  validateContact,
  generateSubject,
  isNonEmptyString,
  isEmailAddress,
  isPhoneLike,
} from "../../src/form/validation";

// Form Validation Suite (Phase 6/8, test-first / red -> green).
//
// Pure-logic gate at the boundary of the /api/contact contract:
//   parse a raw JSON body, require name/email/message (email = a real address),
//   phone OPTIONAL (light format if entered, never a hard failure),
//   reject malformed JSON with 400, and deterministically derive a triage subject.
// Exact-value + boundary assertions; no approximations. No jsdom — direct calls.
// `as const` keeps the status union literal in the assertions below.

const statusMembers: ReadonlyArray<Status> = ["success", "error"];

describe("isNonEmptyString — boundary type guard", () => {
  it("returns true for a trimmed, non-empty string", () => {
    expect(isNonEmptyString("John Doe")).toBe(true);
  });

  it("returns true for a string with real content after trimming", () => {
    expect(isNonEmptyString("  hi  ")).toBe(true);
  });

  it("returns false for empty string and non-string values", () => {
    expect(isNonEmptyString("")).toBe(false);
    expect(isNonEmptyString(42)).toBe(false);
    expect(isNonEmptyString(null)).toBe(false);
    expect(isNonEmptyString({})).toBe(false);
  });

  it("treats a whitespace-only string as empty (trim is the boundary)", () => {
    expect(isNonEmptyString("   ")).toBe(false);
  });
});

describe("isEmailAddress — RFC-ish address validation", () => {
  it("returns true for well-formed addresses", () => {
    const valid = [
      "user@example.com",
      "first.last+tag@sub.example.co.uk",
      "john_doe@domain.org",
      "a@b.co",
    ];
    valid.forEach((addr) => expect(isEmailAddress(addr)).toBe(true));
  });

  it('returns false for strings that are not a real address (not just "@")', () => {
    const invalid = [
      "plainaddress",
      "a@b",
      "a@@b",
      "@b.com",
      "a@.com",
      "a@b.c@e",
      "",
      "@",
    ];
    invalid.forEach((addr) => expect(isEmailAddress(addr)).toBe(false));
  });

  it("accepts an address with surrounding whitespace trimmed before validation", () => {
    expect(isEmailAddress("  jane@example.com  ")).toBe(true);
  });
});

describe("validateContact — required name/email/message present + well-formed", () => {
  it("returns success (200) for a fully valid payload", () => {
    const result = validateContact({
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Let's build something.",
    });
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);
    expect(result.message).toBe("valid contact payload");
  });

  it("accepts a whitespace-trimmed non-empty field", () => {
    const result = validateContact({
      name: "  Amy Lee  ",
      email: "  amy@example.com  ",
      message: "  hi  ",
    });
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);
  });

  it("rejects a payload missing `name` (400, fail fast)", () => {
    const result = validateContact({ email: "a@b.com", message: "m" });
    expect(result.status).toBe("error");
    expect(result.httpStatus).toBe(400);
    expect(result.message).toBe("name is required");
  });

  it("rejects a payload missing `email` (400)", () => {
    const result = validateContact({ name: "A", message: "m" });
    expect(result.status).toBe("error");
    expect(result.message).toBe("email is required");
  });

  it("rejects a payload missing `message` (400)", () => {
    const result = validateContact({ name: "A", email: "a@b.com" });
    expect(result.status).toBe("error");
    expect(result.message).toBe("message is required");
  });

  it("rejects a whitespace-only `name` as empty (400)", () => {
    const result = validateContact({
      name: "   ",
      email: "a@b.com",
      message: "m",
    });
    expect(result.status).toBe("error");
    expect(result.message).toBe("name must not be empty");
  });

  it("rejects a whitespace-only `message` as empty (400)", () => {
    const result = validateContact({
      name: "A",
      email: "a@b.com",
      message: "   ",
    });
    expect(result.status).toBe("error");
    expect(result.message).toBe("message must not be empty");
  });

  it("rejects an email that is present but malformed (400)", () => {
    const result = validateContact({
      name: "A",
      email: "not-an-email",
      message: "m",
    });
    expect(result.status).toBe("error");
    expect(result.message).toBe("email is not a valid address");
  });

  it("rejects a non-string `name` without throwing (400)", () => {
    const result = validateContact({
      name: 123,
      email: "a@b.com",
      message: "m",
    });
    expect(result.status).toBe("error");
    expect(result.message).toBe("name must not be empty");
  });

  it("rejects a null payload (400)", () => {
    const result = validateContact(null);
    expect(result.status).toBe("error");
    expect(result.message).toBe("payload must be an object");
  });

  it("rejects an array payload (400)", () => {
    const result = validateContact([{ name: "A" }] as unknown);
    expect(result.status).toBe("error");
    expect(result.message).toBe("payload must be an object");
  });

  it("reports only the first missing field (fail fast, in name→email→message order)", () => {
    const result = validateContact({});
    expect(result.status).toBe("error");
    expect(result.message).toBe("name is required");
  });

  it("yields a Status-typed union member in every case (no widening)", () => {
    const cases: ContactInput[] = [
      { name: "A", email: "a@b.com", message: "m" },
      { email: "a@b.com", message: "m" },
      {},
    ];
    cases.forEach((payload) => {
      const result = validateContact(payload);
      expect(statusMembers).toContain(result.status);
    });
  });
});

describe("parseContactJSON — raw string -> typed result (malformed JSON = 400, not a throw)", () => {
  it("parses a valid JSON object and returns success", () => {
    const result = parseContactJSON(
      JSON.stringify({ name: "A", email: "a@b.com", message: "m" }),
    );
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);
  });

  it("parses a valid JSON object spanning multiple lines (whitespace tolerated)", () => {
    const raw = `\n{  "name" : "A" ,  "email": "a@b.com",  "message": "m"  }\n`;
    const result = parseContactJSON(raw);
    expect(result.status).toBe("success");
  });

  it("returns a 400 error (typed result, no throw) for malformed JSON", () => {
    const result = parseContactJSON("{ not: valid json ,");
    expect(result.status).toBe("error");
    expect(result.httpStatus).toBe(400);
    expect(result.message).toBe("malformed JSON");
  });

  it("returns a 400 error for an empty string", () => {
    const result = parseContactJSON("");
    expect(result.status).toBe("error");
    expect(result.httpStatus).toBe(400);
  });

  it("returns a 400 error for a JSON string that is not an object (e.g. a number)", () => {
    const result = parseContactJSON("42");
    expect(result.status).toBe("error");
    expect(result.httpStatus).toBe(400);
  });

  it("parses then validates: a valid-JSON but incomplete payload yields 400", () => {
    const result = parseContactJSON(JSON.stringify({ name: "A" }));
    expect(result.status).toBe("error");
    expect(result.httpStatus).toBe(400);
  });

  it("does not throw on any malformed input", () => {
    const inputs = ["", "{", "42", '"x"', "null", "[1,2]"];
    inputs.forEach((raw) => {
      expect(() => parseContactJSON(raw)).not.toThrow();
    });
  });
});

describe("generateSubject — name-based triage subject (Phone OUT of the subject)", () => {
  it("emits a name-based subject when `name` is present", () => {
    const result = generateSubject({ name: "Jane Doe", email: "a@b.com" });
    expect(result).toBe("Jane Doe saw your portfolio and is reaching out");
  });

  it("falls back to the neutral default when `name` is empty", () => {
    const result = generateSubject({ email: "a@b.com" });
    expect(result).toBe("Someone saw your portfolio and is reaching out");
  });

  it("falls back to the neutral default when nothing is present", () => {
    const result = generateSubject({});
    expect(result).toBe("Someone saw your portfolio and is reaching out");
  });

  it("trims the `name` it derives from (deterministic)", () => {
    const result = generateSubject({ name: "  Amy Lee  " });
    expect(result).toBe("Amy Lee saw your portfolio and is reaching out");
  });

  it("ignores `phone` (phone stays out of the subject)", () => {
    const result = generateSubject({
      name: "Jane Doe",
      email: "a@b.com",
      phone: "(555) 010-0000",
    });
    expect(result).toBe("Jane Doe saw your portfolio and is reaching out");
  });

  it("does NOT use an explicit subject (the on-form Subject field is removed)", () => {
    const result = generateSubject({
      name: "A",
      email: "a@b.com",
      subject: "Portfolio Inquiry",
    });
    expect(result).toBe("A saw your portfolio and is reaching out");
  });

  it("produces identical output for identical input (determinism)", () => {
    const payload: ContactInput = { name: "A", email: "a@b.com" };
    expect(generateSubject(payload)).toBe(generateSubject(payload));
  });
});

describe("isPhoneLike — light format check (digits, spaces, + ( ) - .)", () => {
  const valid = [
    "555-0100",
    "(555) 0100",
    "5550100",
    "+1 (555) 010-0000",
    "555.010.0000",
    "555 0100",
  ];
  valid.forEach((value) => {
    expect(isPhoneLike(value)).toBe(true);
  });

  it("returns true for phone-like strings and false for non-phone-like", () => {
    expect(isPhoneLike("555-0100")).toBe(true);
    expect(isPhoneLike("abc")).toBe(false);
    expect(isPhoneLike("555-0100  ")).toBe(true); // leading/trailing trimmed
  });

  it("treats non-string / missing values as false", () => {
    expect(isPhoneLike(42)).toBe(false);
    expect(isPhoneLike(null)).toBe(false);
    expect(isPhoneLike(undefined)).toBe(false);
    expect(isPhoneLike({})).toBe(false);
  });
});

describe("validateContact — optional, non-blocking phone", () => {
  it("accepts a valid phone and returns success 200", () => {
    const result = validateContact({
      name: "A",
      email: "a@b.com",
      message: "m",
      phone: "(555) 010-0000",
    });
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);
  });

  it("accepts a phone even when malformed (light check is NON-BLOCKING)", () => {
    const result = validateContact({
      name: "A",
      email: "a@b.com",
      message: "m",
      phone: "not-a-phone",
    });
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);
  });

  it("ignores an empty / absent phone (still success 200)", () => {
    const result = validateContact({
      name: "A",
      email: "a@b.com",
      message: "m",
    });
    expect(result.status).toBe("success");
    expect(result.httpStatus).toBe(200);

    const emptyPhone = validateContact({
      name: "A",
      email: "a@b.com",
      message: "m",
      phone: "",
    });
    expect(emptyPhone.status).toBe("success");
  });
});
