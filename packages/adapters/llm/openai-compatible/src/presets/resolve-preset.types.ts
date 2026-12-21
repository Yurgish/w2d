import type { LlmLimits } from "./llm-limits.schema.ts";

export interface ResolvedPreset {
  readonly options: { readonly baseUrl: string; readonly model: string };
  readonly needsKey: boolean;
  readonly limits: LlmLimits;
}
