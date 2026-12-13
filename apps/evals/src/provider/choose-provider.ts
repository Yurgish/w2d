import {
  createOpenAiCompatible,
  type ProviderPreset,
  providerPresets,
} from "@w2d/llm-openai-compatible";
import type { ChosenProvider } from "./choose-provider.types.ts";

/** Keeps cloud runs within the free limit of 15 requests per minute. */
const CLOUD_PAUSE_MS = 4_000;

export function chooseProvider(id: string, chosenModel?: string): ChosenProvider {
  const presets: Readonly<Record<string, ProviderPreset>> = providerPresets;
  const preset = presets[id];
  if (!preset) {
    throw new Error(`Unknown provider "${id}", use: ${Object.keys(presets).join(", ")}`);
  }

  const { baseUrl, defaultModel, needsKey } = preset;
  const keyVariable = `W2D_${id.toUpperCase()}_API_KEY`;
  const apiKey = needsKey ? process.env[keyVariable] : undefined;
  if (needsKey && !apiKey) throw new Error(`Set ${keyVariable} in .env`);

  const model = chosenModel ?? defaultModel;
  return {
    llm: createOpenAiCompatible({ baseUrl, model }, { apiKey }),
    model,
    pauseMs: needsKey ? CLOUD_PAUSE_MS : 0,
  };
}
