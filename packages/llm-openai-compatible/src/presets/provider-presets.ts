import type { ProviderPreset } from "./provider-presets.types.ts";

/** Servers the user can choose by name, without knowing their address. */
export const providerPresets = {
  gemini: {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-3.5-flash-lite",
    needsKey: true,
  },
  ollama: {
    baseUrl: "http://localhost:11434/v1",
    defaultModel: "gemma3",
    needsKey: false,
  },
} as const satisfies Record<string, ProviderPreset>;

export type ProviderId = keyof typeof providerPresets;
