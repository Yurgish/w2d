import type { Result, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { resolvePreset } from "@w2d/llm-openai-compatible";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { findApiKey } from "#adapters/secrets/find-api-key.ts";
import type { ProviderOverrides } from "#commands/add/add-word.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { ChosenProvider } from "./choose-provider.types.ts";

export async function chooseProvider(
  config: Config["llm"],
  overrides: ProviderOverrides,
  env: Readonly<Record<string, string | undefined>>,
  secrets: SecretStore,
): Promise<Result<ChosenProvider, CliError>> {
  const provider = overrides.provider ?? config.provider;
  // The model in the file belongs to the provider in the file.
  const configModel = provider === config.provider ? config.model : undefined;
  const { options, needsKey, limits } = resolvePreset(
    provider,
    overrides.model ?? configModel,
    config.limits[provider],
  );
  if (!needsKey) {
    return ok({ provider, options, limits, apiKey: undefined, keyFrom: undefined });
  }

  const found = await findApiKey(provider, options.baseUrl, env, secrets);
  if (!found.ok) {
    return found;
  }
  return found.value
    ? ok({ provider, options, limits, apiKey: found.value.value, keyFrom: found.value.from })
    : err({ code: "api_key_missing", provider });
}
