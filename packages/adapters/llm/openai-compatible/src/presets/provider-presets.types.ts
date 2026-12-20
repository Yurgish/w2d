import type { LlmLimits } from "./llm-limits.schema.ts";

export interface ProviderPreset {
  readonly baseUrl: string;
  readonly defaultModel: string;
  readonly needsKey: boolean;
  readonly limits: LlmLimits;
}
