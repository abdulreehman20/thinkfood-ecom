import type { ZodError } from "zod";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export const SESSION_EXPIRED_MESSAGE =
  "Your session has expired. Please log in again.";

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail<T = never>(
  error: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<T> {
  return { ok: false, error, fieldErrors };
}

/** Report the first validation problem in the schema's own words. */
export function invalid<T = never>(error: ZodError): ActionResult<T> {
  return fail(error.issues[0]?.message ?? "Check the form and try again.", {
    form: error.issues.map((issue) => issue.message),
  });
}

/**
 * Turn a caught error into a message a person can act on. Only our own errors
 * and Better Auth's are written for people; database and runtime errors are not.
 */
export function failFrom<T = never>(
  error: unknown,
  fallback: string,
): ActionResult<T> {
  if (!(error instanceof Error)) return fail(fallback);
  if (error.message === "UNAUTHORIZED") return fail(SESSION_EXPIRED_MESSAGE);
  if (error.message === "FORBIDDEN") {
    return fail("You do not have permission to do this.");
  }
  const readable =
    error.name === "APIError" || (error.name === "Error" && !("code" in error));
  return fail(readable && error.message ? error.message : fallback);
}
