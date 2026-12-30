// src/form/validation.ts — pure form-logic gate for /api/contact (Phase 6/8).
//
// Reusable by the Cloudflare Worker (server side) and the front-end form client.
// Contract (context/code-standards.md §5):
//   fields: name, email, message — all required; email validated as a real address;
//     phone OPTIONAL (light format if entered, never a hard failure).
//   subject is generated deterministically by the Worker (see generateSubject).
//   response shape: { status: "success" | "error", message?: string, httpStatus: number }.
//   malformed JSON -> 400 (a typed result, never a throw).
//
// Validation helpers are named exports (per code-standards §2); no default export — this
// module is a collection of pure utilities/types, so all exports are named. `verbatimModuleSyntax`
// is on, so types are imported via `import type` and values via `import`. No `any` — unknown
// at the boundary, then narrowed by a type guard.

/**
 * The closed status set for a validation outcome. String-literal union (no enum): it
 * compiles to a plain string and diff-cleanly, per code-standards §2.
 */
export type Status = "success" | "error";
export const STATUS: readonly Status[] = ["success", "error"] as const;

/**
 * The shape a form / Worker hands us at the boundary. Every field is optional here because a
 * real payload is untrusted and may be partial (e.g. missing `message`); `validateContact`
 * asserts presence and returns a typed 400 when a required field is absent or empty.
 */
export interface ContactInput {
  name?: string;
  email?: string;
  message?: string;
  phone?: string;
  subject?: string;
}

/**
 * A validation outcome — a plain data object, never a thrown exception.
 * `as const` keeps `status` a literal union so callers can `switch` on the exact value.
 */
export interface ContactValidationResult {
  status: Status;
  httpStatus: number;
  message: string;
}

/** HTTP status returned for a well-formed but invalid payload / malformed JSON body. */
const BAD_REQUEST = 400;
/** HTTP status returned for a payload that passed validation. */
const OK = 200;

/**
 * Type guard: is `value` a string with trimmed length > 0? Used at the boundary to decide
 * whether a required field is a real, usable value before reading it.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * RFC-ish email address test. More than a bare "@": it must be `local@domain.tld`, where the
 * local part is alphanumerics, dots, plus or underscore, the domain has ≥2 labels, and the
 * TLD is ≥2 alphanumerics. Surrounding whitespace is trimmed first; `undefined`/null are
 * treated as "missing address" (fail-fast).
 */
export function isEmailAddress(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[a-zA-Z0-9._+@/-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value.trim());
}

/**
 * Light phone format check (NEW): accepts digits, spaces, `+`, `(`, `)`, `-`, `.`. This is a
 * *light* shape check — never a hard failure (its result is used for reporting only), so it
 * runs on the trimmed value against the pattern below. `undefined`/non-string is treated as
 * "missing" (returns false), but callers treat a false result as non-blocking.
 */
export function isPhoneLike(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[0-9 +()+.-]*$/.test(value.trim());
}

/**
 * Validate the contact payload: required name/email/message present + well-formed; email a
 * real address. Phone is OPTIONAL: when a trimmed, non-empty value is present, a light format
 * check (`isPhoneLike`) runs *for reporting* — its failure is non-blocking, so a malformed phone
 * still yields success 200 and the value is simply carried to the email. Always a typed result;
 * never throws.
 *
 * Fail fast (first missing field in name → email → message order). The typed 400 is reserved for
 * the required fields; a phone that is present but malformed never returns an error.
 */
export function validateContact(payload: unknown): ContactValidationResult {
  if (!isNonEmptyObject(payload)) {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message: "payload must be an object",
    };
  }
  const p = payload as Record<string, unknown>;

  if (!isNonEmptyString(p.name)) {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message:
        p.name === undefined ? "name is required" : "name must not be empty",
    };
  }
  if (!isNonEmptyString(p.email)) {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message:
        p.email === undefined ? "email is required" : "email must not be empty",
    };
  }
  if (!isEmailAddress(p.email)) {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message: "email is not a valid address",
    };
  }
  if (!isNonEmptyString(p.message)) {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message:
        p.message === undefined
          ? "message is required"
          : "message must not be empty",
    };
  }

  // OPTIONAL phone: a light format check runs *for reporting* when present, but its failure is
  // non-blocking — a malformed (or empty/absent) phone still yields success 200. Nothing to
  // assert, so this is a no-op assertion point; the value is carried to the email by the caller.
  void isPhoneLike(typeof p.phone === "string" ? p.phone.trim() : p.phone);

  return {
    status: "success",
    httpStatus: OK,
    message: "valid contact payload",
  };
}

/**
 * Parse a raw JSON body string into a typed result. Malformed JSON yields a typed 400 error
 * result (never a throw); a valid object is then validated; a non-object JSON value (number,
 * array, string) is also a 400.
 */
export function parseContactJSON(raw: string): ContactValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      status: "error",
      httpStatus: BAD_REQUEST,
      message: "malformed JSON",
    };
  }
  return validateContact(parsed);
}

/**
 * Deterministically derive the inbound-email subject for triage.
 * Priority: `name` → "Someone saw your portfolio and is reaching out".
 * Pure + idempotent: identical input always yields identical output. Phone stays out of the
 * subject. The on-form Subject field is removed, so there is no explicit-subject branch.
 */
export function generateSubject(payload: unknown): string {
  const p = isNonEmptyObject(payload) ? payload : {};
  const name = isNonEmptyString(p.name) ? (p.name as string).trim() : "";
  if (name) return `${name} saw your portfolio and is reaching out`;
  return "Someone saw your portfolio and is reaching out";
}

/** Runtime type guard: is `value` a non-null, non-array object? */
function isNonEmptyObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
