import type { z } from "zod";
import type { Result } from "../shared/result.ts";

export interface StructuredRequest {
  readonly system: string;
  readonly prompt: string;
  /** Shape the answer should have; adapters convert it to JSON Schema. */
  readonly schema: z.ZodType;
}

export interface LlmError {
  readonly code:
    | "unauthorized"
    | "rate_limited"
    /** The provider cannot be reached, timed out, or failed on its side. */
    | "unavailable"
    /** The provider answered, but not with JSON. */
    | "invalid_response";
  /** Details for the user. Must never contain the API key. */
  readonly message: string;
}

export interface LlmProvider {
  /**
   * Returns the parsed JSON as `unknown`: core validates it against the schema,
   * so adapters must not assume the model followed it.
   */
  generateStructured(request: StructuredRequest): Promise<Result<unknown, LlmError>>;
}
