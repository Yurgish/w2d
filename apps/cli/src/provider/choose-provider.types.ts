import type { ProviderId, ResolvedPreset } from "@w2d/llm-openai-compatible";

/** Flags and environment variables: they win over the config file. */
export interface ProviderOverrides {
  readonly provider?: ProviderId | undefined;
  readonly model?: string | undefined;
}

export interface ChosenProvider {
  readonly options: ResolvedPreset["options"];
  /** `undefined` for a provider without keys. */
  readonly apiKey: string | undefined;
}
