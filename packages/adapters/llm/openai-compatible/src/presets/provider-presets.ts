import type { ProviderId } from "./provider-id.schema.ts";
import type { ProviderPreset } from "./provider-presets.types.ts";

export const providerPresets: Readonly<Record<ProviderId, ProviderPreset>> = {
  gemini: {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-3.5-flash-lite",
    needsKey: true,
    limits: { parallel: 3, pauseSeconds: 60, maxPauses: 3 },
  },
  ollama: {
    baseUrl: "http://localhost:11434/v1",
    defaultModel: "gemma3",
    needsKey: false,
    limits: { parallel: 1, pauseSeconds: 60, maxPauses: 3 },
  },
};
