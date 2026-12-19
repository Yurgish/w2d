import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { ProviderId, resolvePreset } from "@w2d/llm-openai-compatible";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import { apiKeySecretName } from "#adapters/secrets/api-key-secret-name.ts";
import { describeSecretError } from "#present/describe-secret-error.ts";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askApiKey } from "./ask-api-key.ts";
import { askLanguage } from "./ask-language.ts";
import { askModel } from "./ask-model.ts";
import { findLocalModels } from "./find-local-models.ts";
import type { SetupDeps } from "./setup.types.ts";
import { waitForAnki } from "./wait-for-anki.ts";

/** `current` gives the suggested answers; the file keeps everything the questions do not touch. */
export async function runSetup(
  path: string,
  current: Config | undefined,
  deps: SetupDeps,
): Promise<Result<Config, CliError>> {
  const { terminal } = deps;
  const nativeLang = await askLanguage(terminal, "Your native language?", {
    suggested: current?.profile.nativeLang,
  });
  if (!nativeLang.ok) {
    return nativeLang;
  }
  const learningLang = await askLanguage(terminal, "Which language are you learning?", {
    suggested: current?.profile.learningLang,
    taken: nativeLang.value,
  });
  if (!learningLang.ok) {
    return learningLang;
  }

  const chosen = await terminal.select(
    "Which AI should write your notes?",
    ProviderId.options.map((id) => ({ value: id, label: providerLabels[id].choice })),
    current?.llm.provider,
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
    current: current?.llm.provider === provider ? current.llm.model : undefined,
    models: access.value.models,
    offerAll: !needsKey,
  });
  if (!model.ok) {
    return model;
  }

  const { newKey } = access.value;
  if (newKey !== undefined) {
    const saved = await deps.secrets.set(apiKeySecretName(options.baseUrl), newKey);
    if (!saved.ok) {
      return err(describeSecretError(saved.error, provider));
    }
  }

  const config = await updateConfigFile(path, (file) => {
    const { model: _previous, ...llm } = section(file.llm);
    return {
      ...file,
      profile: {
        ...section(file.profile),
        nativeLang: nativeLang.value,
        learningLang: learningLang.value,
      },
      // The default model is not written, so a better default reaches the user later.
      llm: { ...llm, provider, ...(model.value !== options.model && { model: model.value }) },
    };
  });
  if (config.ok) {
    await waitForAnki(config.value.anki, deps);
  }
  return config;
}

function section(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? { ...value } : {};
}
