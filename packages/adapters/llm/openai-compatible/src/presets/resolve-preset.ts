import type { ProviderId } from "./provider-id.schema.ts";
import { providerPresets } from "./provider-presets.ts";
import type { ResolvedPreset } from "./resolve-preset.types.ts";

/** Without a model, uses the default one of the provider. */
export function resolvePreset(provider: ProviderId, model: string | undefined): ResolvedPreset {
  const { baseUrl, defaultModel, needsKey } = providerPresets[provider];
  return { options: { baseUrl, model: model ?? defaultModel }, needsKey };
}
