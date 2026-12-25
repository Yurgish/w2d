import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { ProviderId, resolvePreset } from "@w2d/llm-openai-compatible";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askApiKey } from "./ask-api-key.ts";
import { askModel } from "./ask-model.ts";
import { findLocalModels } from "./find-local-models.ts";
import type { ProviderAnswer, ProviderDeps } from "./provider.types.ts";

/** The AI, its key, and the model; nothing is saved yet. */
export async function askProvider(
  current: Config["llm"] | undefined,
  deps: ProviderDeps,
): Promise<Result<ProviderAnswer, CliError>> {
  const { terminal } = deps;
  const chosen = await terminal.select(
    "Which AI should write your notes?",
    ProviderId.options.map((id) => ({ value: id, label: providerLabels[id].choice })),
    current?.provider,
  );
  if (!chosen.ok) {
    return chosen;
  }
  const provider = ProviderId.parse(chosen.value);
  const { options, needsKey } = resolvePreset(provider, undefined);
  const access = needsKey
    ? await askApiKey(provider, options.baseUrl, deps)
    : ok(await findLocalModels(provider, options, deps));
  if (!access.ok) {
    return access;
  }
  const model = await askModel(terminal, {
    providerName: providerLabels[provider].name,
    defaultModel: options.model,
    current: current?.provider === provider ? current.model : undefined,
    models: access.value.models,
    offerAll: !needsKey,
  });
  if (!model.ok) {
    return model;
  }
  return ok({
    provider,
    model: model.value,
    defaultModel: options.model,
    baseUrl: options.baseUrl,
    newKey: access.value.newKey,
  });
}
