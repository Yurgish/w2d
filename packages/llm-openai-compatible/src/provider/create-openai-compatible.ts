import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { err, type LlmProvider, ok } from "@w2d/core";
import { generateText, jsonSchema, Output } from "ai";
import type { OpenAiCompatibleDeps } from "./create-openai-compatible.types.ts";
import { OpenAiCompatibleOptions } from "./openai-compatible-options.schema.ts";
import { toJsonSchema } from "./to-json-schema.ts";
import { toLlmError } from "./to-llm-error.ts";

/**
 * Works with any server that has an OpenAI-style `/chat/completions` endpoint
 * and supports `response_format: json_schema`: Gemini, Ollama, LM Studio, OpenAI.
 * The AI SDK itself repeats rate-limited and failed requests with a growing pause.
 */
export function createOpenAiCompatible(
  options: OpenAiCompatibleOptions,
  { apiKey, fetch }: OpenAiCompatibleDeps = {},
): LlmProvider {
  const { baseUrl, model, timeoutMs } = OpenAiCompatibleOptions.parse(options);
  const provider = createOpenAICompatible({
    name: "openai-compatible",
    baseURL: baseUrl,
    supportsStructuredOutputs: true,
    ...(apiKey && { apiKey }),
    ...(fetch && { fetch }),
  });

  return {
    async generateStructured({ system, prompt, schema }) {
      try {
        const { output } = await generateText({
          model: provider(model),
          system,
          prompt,
          // Without a validator the SDK only parses JSON: core checks the shape.
          output: Output.object({ schema: jsonSchema<unknown>(toJsonSchema(schema)) }),
          abortSignal: AbortSignal.timeout(timeoutMs),
        });
        return ok(output);
      } catch (error) {
        return err(toLlmError(error, apiKey));
      }
    },
  };
}
