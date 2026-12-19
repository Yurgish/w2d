import type { Result, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { apiKeyVariable, resolvePreset } from "@w2d/llm-openai-compatible";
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
  const { options, needsKey } = resolvePreset(provider, overrides.model ?? configModel);
  if (!needsKey) {
    return ok({ provider, options, apiKey: undefined, keyFrom: undefined });
  }

  const found = await findApiKey(provider, options.baseUrl, env, secrets);
  if (!found.ok) {
    return found;
  }
  return found.value
    ? ok({ provider, options, apiKey: found.value.value, keyFrom: found.value.from })
    : err({
        code: "config",
        message: `No API key for ${provider}: run "w2d setup", or set ${apiKeyVariable(provider)}`,
      });
}
