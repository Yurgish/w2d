import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { ProviderId } from "./provider-id.schema.ts";
import { providerPresets } from "./provider-presets.ts";
import type { MissingKeyError, ResolvedPreset } from "./resolve-preset.types.ts";

/** Without a model, uses the default one of the provider. */
export function resolvePreset(
  provider: ProviderId,
  model: string | undefined,
  env: Readonly<Record<string, string | undefined>>,
): Result<ResolvedPreset, MissingKeyError> {
  const { baseUrl, defaultModel, needsKey } = providerPresets[provider];
  const options = { baseUrl, model: model ?? defaultModel };
  if (!needsKey) {
    return ok({ options, apiKey: undefined });
  }

  const keyVariable = `W2D_${provider.toUpperCase()}_API_KEY`;
  const apiKey = env[keyVariable];
  if (apiKey) {
    return ok({ options, apiKey });
  }
  return err({
    code: "missing_key",
    message: `No API key for ${provider}: set the ${keyVariable} environment variable`,
  });
}
