import type { LlmError } from "@w2d/core";
import { APICallError, NoObjectGeneratedError, NoOutputGeneratedError, RetryError } from "ai";
import { llmErrorCode } from "./llm-error-code.ts";
import { readRetryAfter } from "./read-retry-after.ts";
import { readServerMessage } from "./read-server-message.ts";

export function toLlmError(error: unknown, apiKey?: string): LlmError {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  const message = describe(cause);
  const code = codeOf(cause, message);
  const retryAfterMs =
    code === "rate_limited" && APICallError.isInstance(cause) ? readRetryAfter(cause) : undefined;
  // Some servers repeat the key they were given in the error text.
  return {
    code,
    message: apiKey ? message.replaceAll(apiKey, "***") : message,
    ...(retryAfterMs !== undefined && { retryAfterMs }),
  };
}

function codeOf(error: unknown, message: string): LlmError["code"] {
  if (NoObjectGeneratedError.isInstance(error) || NoOutputGeneratedError.isInstance(error)) {
    return "invalid_response";
  }
  return APICallError.isInstance(error) ? llmErrorCode(error.statusCode, message) : "unavailable";
}

function describe(error: unknown): string {
  if (APICallError.isInstance(error)) {
    const text = readServerMessage(error.responseBody) ?? error.message;
    return error.statusCode === undefined ? text : `${text} (HTTP ${error.statusCode})`;
  }
  if (NoObjectGeneratedError.isInstance(error) && error.finishReason === "length") {
    return "The answer was cut off because it was too long";
  }
  return error instanceof Error ? error.message : String(error);
}
