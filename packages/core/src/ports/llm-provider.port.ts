import type { z } from "zod";
import type { Result } from "#domain/shared/result.ts";

export interface StructuredRequest {
  readonly system: string;
  readonly prompt: string;
  readonly schema: z.ZodType;
}

export interface LlmError {
  readonly code:
    | "unauthorized"
    | "rate_limited"
    | "unavailable"
    /** The provider answered, but not with JSON. */
    | "invalid_response";
  /** Details for the user. Must never contain the API key. */
  readonly message: string;
  /** For `rate_limited`: when to try again, if the provider says. */
  readonly retryAfterMs?: number;
}

export interface LlmProvider {
  /** Core validates the result, so adapters must not assume the model followed the schema. */
  generateStructured(request: StructuredRequest): Promise<Result<unknown, LlmError>>;
}
