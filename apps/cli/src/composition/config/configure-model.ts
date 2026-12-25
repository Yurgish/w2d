import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import { resolvePreset } from "@w2d/llm-openai-compatible";
import { withProvider } from "#adapters/config-file/llm-settings.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { ModelRequest } from "#commands/config/model/model-request.types.ts";
import { askProvider } from "#commands/setup/provider/ask-provider.ts";
import type { ProviderAnswer } from "#commands/setup/provider/provider.types.ts";
import { saveApiKey } from "#commands/setup/provider/save-api-key.ts";
import { createSetupDeps } from "#composition/create-setup-deps.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadSettings } from "./load-settings.ts";

/** `w2d config model`: the questions of setup about the AI, or a model for scripts. */
export async function configureModel(
  { model, provider }: ModelRequest,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<ConfigOutcome, CliError>> {
  const { configPath } = environment;
  const config = await loadSettings(configPath);
  if (!config.ok) {
    return config;
  }
  const deps = createSetupDeps(environment, terminal);
  const answer =
    model === undefined && provider === undefined
      ? await askProvider(config.value.llm, deps)
      : ok(givenAnswer(provider ?? config.value.llm.provider, model));
  if (!answer.ok) {
    return answer;
  }
  const keySaved = await saveApiKey(answer.value, deps.secrets);
  if (!keySaved.ok) {
    return keySaved;
  }
  const saved = await updateConfigFile(configPath, (file) => withProvider(file, answer.value));
  return saved.ok
    ? ok({ kind: "model", provider: answer.value.provider, model: answer.value.model })
    : saved;
}

/** Nothing is checked: `add` says what is wrong with the key or the model. */
function givenAnswer(provider: ProviderId, model: string | undefined): ProviderAnswer {
  const { options } = resolvePreset(provider, undefined);
  return {
    provider,
    model: model ?? options.model,
    defaultModel: options.model,
    baseUrl: options.baseUrl,
    newKey: undefined,
  };
}
