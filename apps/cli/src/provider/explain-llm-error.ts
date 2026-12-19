import type { LlmError } from "@w2d/core";
import type { listModels } from "@w2d/llm-openai-compatible";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import type { ChosenProvider } from "./choose-provider.types.ts";
import { hasModel } from "./has-model.ts";
import { providerLabels } from "./provider-labels.ts";

/** A missing model and a missing connection give the same error, so this asks for the models. */
export async function explainLlmError(
  error: LlmError,
  chosen: ChosenProvider,
  askModels: typeof listModels,
): Promise<string> {
  const { provider, options, apiKey, keyFrom } = chosen;
  const { name } = providerLabels[provider];
  const isLocal = apiKey === undefined;

  switch (error.code) {
    case "unauthorized": {
      const fix =
        keyFrom === "environment"
          ? `Check the key in ${apiKeyVariable(provider)}`
          : 'Run "w2d setup" to enter another key';
      return `${name} did not accept the API key: ${error.message}\n${fix}`;
    }
    case "rate_limited":
      return `The limit of ${name} is reached: ${error.message}\nWait a minute and try again. If it does not help, use another model: --model or "w2d setup"`;
    case "invalid_response":
      return `${name} gave a wrong answer: ${error.message}\nTry again, or use a stronger model: --model or "w2d setup"`;
    case "unavailable":
      break;
  }

  const models = await askModels(options.baseUrl, { apiKey });
  if (!models.ok) {
    return isLocal
      ? `${name} does not answer at ${options.baseUrl}: ${error.message}\nStart ${name} and try again`
      : `No answer from ${name}: ${error.message}\nCheck your internet connection. If it works, ${name} may be down: try later`;
  }
  if (!hasModel(models.value, options.model)) {
    const install = isLocal
      ? `Install it with "ollama pull ${options.model}", or choose`
      : "Choose";
    return `${name} has no model "${options.model}"\n${install} another one: --model or "w2d setup"`;
  }
  return `${name} could not answer: ${error.message}\nTry again later`;
}
