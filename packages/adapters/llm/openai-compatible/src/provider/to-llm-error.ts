import type { LlmError } from "@w2d/core";
import { APICallError, NoObjectGeneratedError, NoOutputGeneratedError, RetryError } from "ai";

export function toLlmError(error: unknown, apiKey?: string): LlmError {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  const message = describe(cause);
  // Some servers repeat the key they were given in the error text.
  return {
    code: codeOf(cause, message),
    message: apiKey ? message.replaceAll(apiKey, "***") : message,
  };
}

function codeOf(error: unknown, message: string): LlmError["code"] {
  if (NoObjectGeneratedError.isInstance(error) || NoOutputGeneratedError.isInstance(error)) {
    return "invalid_response";
  }
  if (APICallError.isInstance(error)) {
    const { statusCode } = error;
    if (statusCode === 401 || statusCode === 403) {
      return "unauthorized";
    }
    // Gemini answers 400 to a wrong key.
    if (statusCode === 400 && /api key/i.test(message)) {
      return "unauthorized";
    }
    if (statusCode === 429) {
      return "rate_limited";
    }
  }
  return "unavailable";
}

function describe(error: unknown): string {
  if (APICallError.isInstance(error)) {
    const text = serverMessage(error.responseBody) ?? error.message;
    return error.statusCode === undefined ? text : `${text} (HTTP ${error.statusCode})`;
  }
  if (NoObjectGeneratedError.isInstance(error) && error.finishReason === "length") {
    return "The answer was cut off because it was too long";
  }
  return error instanceof Error ? error.message : String(error);
}

/** Gemini wraps the usual `{ error: { message } }` in an array, which the SDK cannot read. */
function serverMessage(body: string | undefined): string | undefined {
  try {
    const parsed: unknown = JSON.parse(body ?? "");
    const first = Array.isArray(parsed) ? parsed[0] : parsed;
    const message = first?.error?.message;
    return typeof message === "string" ? message : undefined;
  } catch {
    return undefined;
  }
}
