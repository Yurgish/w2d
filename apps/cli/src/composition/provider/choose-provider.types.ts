import type { ProviderId, ResolvedPreset } from "@w2d/llm-openai-compatible";
import type { FoundKey } from "#adapters/secrets/found-key.types.ts";

export interface ChosenProvider {
  readonly provider: ProviderId;
  readonly options: ResolvedPreset["options"];
  /** `undefined` for a provider without keys. */
  readonly apiKey: string | undefined;
  readonly keyFrom: FoundKey["from"] | undefined;
}
