import type { ProviderId } from "@w2d/llm-openai-compatible";

export const providerLabels: Readonly<
  Record<ProviderId, { readonly name: string; readonly choice: string; readonly keyUrl?: string }>
> = {
  gemini: {
    name: "Gemini",
    choice: "Gemini by Google: in the cloud, free limit, needs an API key",
    keyUrl: "https://aistudio.google.com/apikey",
  },
  ollama: {
    name: "Ollama",
    choice: "Ollama: runs on this computer, no key, needs a strong computer",
  },
};
