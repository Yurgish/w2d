import type { LlmLimits, ProviderId, ResolvedPreset } from "@w2d/llm-openai-compatible";
import type { FoundKey } from "#adapters/secrets/found-key.types.ts";

export interface ChosenProvider {
  readonly provider: ProviderId;
  readonly options: ResolvedPreset["options"];
  /** `undefined` for a provider without keys. */
  readonly apiKey: string | undefined;
  readonly limits: LlmLimits;
  readonly keyFrom: FoundKey["from"] | undefined;
}
