import { createOpenAiCompatible, ProviderId, resolvePreset } from "@w2d/llm-openai-compatible";
import type { ChosenProvider } from "./choose-provider.types.ts";

/** Keeps cloud runs within the free limit of 15 requests per minute. */
const CLOUD_PAUSE_MS = 4_000;

export function chooseProvider(id: string, model?: string): ChosenProvider {
  const provider = ProviderId.safeParse(id);
  if (!provider.success) {
    throw new Error(`Unknown provider "${id}", use: ${ProviderId.options.join(", ")}`);
  }

  const preset = resolvePreset(provider.data, model, process.env);
  if (!preset.ok) {
    throw new Error(preset.error.message);
  }
  const { options, apiKey } = preset.value;
  return {
    llm: createOpenAiCompatible(options, { apiKey }),
    model: options.model,
    pauseMs: apiKey === undefined ? 0 : CLOUD_PAUSE_MS,
  };
}
