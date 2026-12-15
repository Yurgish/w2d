import type { ProviderId } from "@w2d/llm-openai-compatible";

/** Flags and environment variables: they win over the config file. */
export interface ProviderOverrides {
  readonly provider?: ProviderId | undefined;
  readonly model?: string | undefined;
}
