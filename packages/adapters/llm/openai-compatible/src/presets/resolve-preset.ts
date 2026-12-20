import { LlmLimits } from "./llm-limits.schema.ts";
import type { ProviderId } from "./provider-id.schema.ts";
import { providerPresets } from "./provider-presets.ts";
import type { ResolvedPreset } from "./resolve-preset.types.ts";

/** Uses the defaults of the provider for the model and the limits that are not given. */
export function resolvePreset(
  provider: ProviderId,
  model: string | undefined,
  limits: Partial<LlmLimits> = {},
): ResolvedPreset {
  const { baseUrl, defaultModel, needsKey, limits: defaultLimits } = providerPresets[provider];
  return {
    options: { baseUrl, model: model ?? defaultModel },
    needsKey,
    limits: LlmLimits.parse({ ...defaultLimits, ...limits }),
  };
}
