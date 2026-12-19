import type { LlmError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import { providerLabels } from "#provider/provider-labels.ts";
import { findApiKey } from "#secret/find-api-key.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { ProviderAccess, SetupDeps } from "./setup.types.ts";

const KEEP = "keep";

/** Asks again until the provider accepts the key; a key it could not check is taken as is. */
export async function askApiKey(
  provider: ProviderId,
  baseUrl: string,
  deps: SetupDeps,
): Promise<Result<ProviderAccess, CliError>> {
  const { terminal } = deps;
  const { name, keyUrl } = providerLabels[provider];
  const check = async (apiKey: string) => {
    const models = await terminal.withProgress("Checking the key", () =>
      deps.listModels(baseUrl, { apiKey }),
    );
    if (!models.ok && models.error.code !== "unauthorized") {
      terminal.warn(
        `Could not check the key: ${models.error.message}\nCheck your internet connection. Setup goes on with the key as it is`,
      );
    }
    return models;
  };

  const found = await findApiKey(provider, baseUrl, deps.env, deps.secrets);
  if (!found.ok) {
    return found;
  }
  if (found.value?.from === "environment") {
    const variable = apiKeyVariable(provider);
    terminal.info(`Using the key from ${variable}`);
    const models = await check(found.value.value);
    return isRejected(models)
      ? err({
          code: "config",
          message: `${name} did not accept the key in ${variable}: ${models.error.message}`,
        })
      : ok({ apiKey: found.value.value, models: listed(models), isNewKey: false });
  }

  if (found.value) {
    const choice = await terminal.select(
      `A key for ${name} is saved`,
      [
        { value: KEEP, label: "Keep it" },
        { value: "new", label: "Enter a new one" },
      ],
      KEEP,
    );
    if (!choice.ok) {
      return choice;
    }
    if (choice.value === KEEP) {
      const models = await check(found.value.value);
      if (!isRejected(models)) {
        return ok({ apiKey: found.value.value, models: listed(models), isNewKey: false });
      }
      terminal.warn(`${name} no longer accepts the saved key: ${models.error.message}`);
    }
  }

  const where = keyUrl ? ` (get one at ${keyUrl})` : "";
  for (;;) {
    const typed = await terminal.secret(`Paste your ${name} API key${where}`, (value) =>
      value.trim() === "" ? "The key is empty" : undefined,
    );
    if (!typed.ok) {
      return typed;
    }
    const apiKey = typed.value.trim();
    const models = await check(apiKey);
    if (!isRejected(models)) {
      return ok({ apiKey, models: listed(models), isNewKey: true });
    }
    terminal.warn(`${name} did not accept the key: ${models.error.message}`);
  }
}

function isRejected(
  models: Result<readonly string[], LlmError>,
): models is { readonly ok: false; readonly error: LlmError } {
  return !models.ok && models.error.code === "unauthorized";
}

function listed(models: Result<readonly string[], LlmError>): readonly string[] | undefined {
  return models.ok ? models.value : undefined;
}
