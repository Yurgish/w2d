import type { LlmError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { OpenAiCompatibleDeps } from "#provider/create-openai-compatible.types.ts";
import { llmErrorCode } from "#provider/llm-error-code.ts";
import { readServerMessage } from "#provider/read-server-message.ts";
import { ModelList } from "./model-list.schema.ts";

const TIMEOUT_MS = 15_000;

/**
 * Costs no tokens, so it also checks a key cheaply.
 * Ollama lists only the models that are installed.
 */
export async function listModels(
  baseUrl: string,
  { apiKey, fetch = globalThis.fetch }: OpenAiCompatibleDeps = {},
): Promise<Result<readonly string[], LlmError>> {
  const hide = (message: string) => (apiKey ? message.replaceAll(apiKey, "***") : message);

  let response: Response;
  let body: string;
  try {
    response = await fetch(`${baseUrl}/models`, {
      headers: apiKey ? { authorization: `Bearer ${apiKey}` } : {},
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = await response.text();
  } catch (error) {
    return err({
      code: "unavailable",
      message: hide(error instanceof Error ? error.message : String(error)),
    });
  }

  if (!response.ok) {
    const message = `${readServerMessage(body) ?? response.statusText} (HTTP ${response.status})`;
    return err({ code: llmErrorCode(response.status, message), message: hide(message) });
  }

  const models = readModels(body);
  if (models === undefined) {
    return err({ code: "invalid_response", message: "The server did not send a list of models" });
  }
  // Gemini names its models `models/gemini-…`, but expects them without the prefix.
  return ok(models.data.map(({ id }) => id.replace(/^models\//u, "")));
}

export type ListModels = typeof listModels;

function readModels(body: string): ModelList | undefined {
  try {
    return ModelList.safeParse(JSON.parse(body)).data;
  } catch {
    return undefined;
  }
}
