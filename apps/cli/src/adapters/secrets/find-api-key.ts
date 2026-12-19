import type { Result, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import { describeSecretError } from "#present/describe-secret-error.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { apiKeySecretName } from "./api-key-secret-name.ts";
import type { FoundKey } from "./found-key.types.ts";

/** The environment wins, so CI and development need no keychain. `null` if there is no key. */
export async function findApiKey(
  provider: ProviderId,
  baseUrl: string,
  env: Readonly<Record<string, string | undefined>>,
  secrets: SecretStore,
): Promise<Result<FoundKey | null, CliError>> {
  const fromEnv = env[apiKeyVariable(provider)];
  if (fromEnv) {
    return ok({ value: fromEnv, from: "environment" });
  }
  const saved = await secrets.get(apiKeySecretName(baseUrl));
  if (!saved.ok) {
    return err(describeSecretError(saved.error, provider));
  }
  return ok(saved.value ? { value: saved.value, from: "keychain" } : null);
}
