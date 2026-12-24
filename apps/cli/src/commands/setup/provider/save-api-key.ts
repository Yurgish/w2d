import type { Result, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { apiKeySecretName } from "#adapters/secrets/api-key-secret-name.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { ProviderAnswer } from "./provider.types.ts";

/** Before the settings, so they never point at a key that is not saved. */
export async function saveApiKey(
  { provider, baseUrl, newKey }: ProviderAnswer,
  secrets: SecretStore,
): Promise<Result<undefined, CliError>> {
  if (newKey === undefined) {
    return ok(undefined);
  }
  const saved = await secrets.set(apiKeySecretName(baseUrl), newKey);
  return saved.ok ? ok(undefined) : err({ code: "keychain_failed", provider, reason: saved.error });
}
