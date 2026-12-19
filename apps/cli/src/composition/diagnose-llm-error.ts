import type { LlmError } from "@w2d/core";
import type { ListModels } from "@w2d/llm-openai-compatible";
import type { ChosenProvider } from "#provider/choose-provider.types.ts";
import { hasModel } from "#provider/has-model.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

/** A missing model and a missing connection give the same error, so this asks for the models. */
export async function diagnoseLlmError(
  { code, message: detail }: LlmError,
  { provider, options, apiKey, keyFrom }: ChosenProvider,
  askModels: ListModels,
): Promise<Diagnosis> {
  switch (code) {
    case "unauthorized":
      return { code: "llm_unauthorized", provider, keyFrom, detail };
    case "rate_limited":
      return { code: "llm_rate_limited", provider, detail };
    case "invalid_response":
      return { code: "llm_invalid_response", provider, detail };
    case "unavailable":
      break;
  }

  const { baseUrl, model } = options;
  const isLocal = apiKey === undefined;
  const models = await askModels(baseUrl, { apiKey });
  if (!models.ok) {
    return { code: "llm_no_answer", provider, baseUrl, isLocal, detail };
  }
  return hasModel(models.value, model)
    ? { code: "llm_unavailable", provider, detail }
    : { code: "llm_model_missing", provider, model, isLocal, detail };
}
