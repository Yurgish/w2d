import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import { findApiKey } from "#adapters/secrets/find-api-key.ts";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { checkKey } from "./check-key.ts";
import type { ProviderAccess, SetupDeps } from "./setup.types.ts";

const KEEP = "keep";

type Access = Promise<Result<ProviderAccess, CliError>>;

/** Takes the key from the environment or the keychain, or asks for a new one. */
export async function askApiKey(provider: ProviderId, baseUrl: string, deps: SetupDeps): Access {
  const found = await findApiKey(provider, baseUrl, deps.env, deps.secrets);
  if (!found.ok) {
    return found;
  }
  switch (found.value?.from) {
    case "environment":
      return checkEnvironmentKey(found.value.value, provider, baseUrl, deps);
    case "keychain":
      return offerSavedKey(found.value.value, provider, baseUrl, deps);
    case undefined:
      return askNewKey(provider, baseUrl, deps);
  }
}

async function checkEnvironmentKey(
  apiKey: string,
  provider: ProviderId,
  baseUrl: string,
  deps: SetupDeps,
): Access {
  const variable = apiKeyVariable(provider);
  deps.terminal.info(`Using the key from ${variable}`);
  const check = await checkKey(apiKey, baseUrl, deps);
  if (check.isRejected) {
    const { name } = providerLabels[provider];
    const message = `${name} did not accept the key in ${variable}: ${check.reason}`;
    return err({ code: "config", message });
  }
  return ok({ models: check.models });
}

async function offerSavedKey(
  apiKey: string,
  provider: ProviderId,
  baseUrl: string,
  deps: SetupDeps,
): Access {
  const { terminal } = deps;
  const { name } = providerLabels[provider];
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
    const check = await checkKey(apiKey, baseUrl, deps);
    if (!check.isRejected) {
      return ok({ models: check.models });
    }
    terminal.warn(`${name} no longer accepts the saved key: ${check.reason}`);
  }
  return askNewKey(provider, baseUrl, deps);
}

/** Asks again until the provider accepts the key. */
async function askNewKey(provider: ProviderId, baseUrl: string, deps: SetupDeps): Access {
  const { terminal } = deps;
  const { name, keyUrl } = providerLabels[provider];
  const where = keyUrl ? ` (get one at ${keyUrl})` : "";
  for (;;) {
    const typed = await terminal.secret(`Paste your ${name} API key${where}`, (value) =>
      value.trim() === "" ? "The key is empty" : undefined,
    );
    if (!typed.ok) {
      return typed;
    }
    const newKey = typed.value.trim();
    const check = await checkKey(newKey, baseUrl, deps);
    if (!check.isRejected) {
      return ok({ models: check.models, newKey });
    }
    terminal.warn(`${name} did not accept the key: ${check.reason}`);
  }
}
