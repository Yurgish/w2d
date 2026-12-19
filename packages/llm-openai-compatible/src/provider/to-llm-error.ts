import type { LlmError } from "@w2d/core";
import { APICallError, NoObjectGeneratedError, NoOutputGeneratedError, RetryError } from "ai";
import { llmErrorCode } from "./llm-error-code.ts";
import { readServerMessage } from "./read-server-message.ts";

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
