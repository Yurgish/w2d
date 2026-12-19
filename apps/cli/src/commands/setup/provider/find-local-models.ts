import type { ProviderId } from "@w2d/llm-openai-compatible";
import { providerLabels } from "#present/provider-labels.ts";
import type { ProviderAccess, ProviderDeps } from "./provider.types.ts";

/** Setup goes on without the models: the user can start the provider later. */
export async function findLocalModels(
  provider: ProviderId,
  options: { readonly baseUrl: string; readonly model: string },
  { terminal, listModels }: ProviderDeps,
): Promise<ProviderAccess> {
  const { name } = providerLabels[provider];
  const { baseUrl, model } = options;
  const models = await terminal.withProgress(`Looking for models in ${name}`, () =>
    listModels(baseUrl),
  );
  if (!models.ok) {
    terminal.warn(
      `${name} does not answer at ${baseUrl}: ${models.error.message}\nStart it before adding words`,
    );
    return { models: undefined };
  }
  if (models.value.length === 0) {
    terminal.warn(`${name} has no models yet: run "ollama pull ${model}"`);
    return { models: undefined };
  }
  return { models: models.value };
}
