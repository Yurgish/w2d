import type { SecretError } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import type { CliError } from "../shared/cli-error.types.ts";

export function describeSecretError(error: SecretError, provider: ProviderId): CliError {
  const variable = apiKeyVariable(provider);
  return {
    code: "config",
    message:
      error.code === "unavailable"
        ? `The system keychain is not available: ${error.message}\nOn Linux it needs Secret Service, e.g. GNOME Keyring or KWallet. Or set the ${variable} environment variable`
        : `Could not use the system keychain: ${error.message}`,
  };
}
