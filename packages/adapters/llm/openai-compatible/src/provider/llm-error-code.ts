import type { LlmError } from "@w2d/core";

/** For an HTTP error; `message` is the text the server sent. */
export function llmErrorCode(statusCode: number | undefined, message: string): LlmError["code"] {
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
  return "unavailable";
}
