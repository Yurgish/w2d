import type { LlmError, LlmProvider, StructuredRequest } from "../ports/llm-provider.ts";
import type { Result } from "../result.ts";

/** Returns the given answers in order and records the requests it received. */
export class FakeProvider implements LlmProvider {
  readonly requests: StructuredRequest[] = [];
  readonly #responses: Result<unknown, LlmError>[];

  constructor(responses: readonly Result<unknown, LlmError>[]) {
    this.#responses = [...responses];
  }

  async generateStructured(request: StructuredRequest): Promise<Result<unknown, LlmError>> {
    this.requests.push(request);
    const response = this.#responses.shift();
    if (response === undefined) {
      throw new Error(`FakeProvider has no response for request #${this.requests.length}`);
    }
    return response;
  }
}
