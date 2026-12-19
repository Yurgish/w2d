import {
  apiKeyVariable,
  createOpenAiCompatible,
  ProviderId,
  resolvePreset,
} from "@w2d/llm-openai-compatible";
import type { ChosenProvider } from "./choose-provider.types.ts";

/** Keeps cloud runs within the free limit of 15 requests per minute. */
const CLOUD_PAUSE_MS = 4_000;

export function chooseProvider(id: string, model?: string): ChosenProvider {
  const provider = ProviderId.safeParse(id);
  if (!provider.success) {
    throw new Error(`Unknown provider "${id}", use: ${ProviderId.options.join(", ")}`);
  }

  const { options, needsKey } = resolvePreset(provider.data, model);
  const variable = apiKeyVariable(provider.data);
  const apiKey = needsKey ? process.env[variable] : undefined;
  if (needsKey && !apiKey) {
    throw new Error(`No API key for ${provider.data}: set ${variable} in .env`);
  }
  return {
    llm: createOpenAiCompatible(options, { apiKey }),
    model: options.model,
    pauseMs: apiKey === undefined ? 0 : CLOUD_PAUSE_MS,
  };
}
