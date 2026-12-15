import type { Result } from "@w2d/core";
import { err } from "@w2d/core";
import type { ResolvedPreset } from "@w2d/llm-openai-compatible";
import { resolvePreset } from "@w2d/llm-openai-compatible";
import type { Config } from "../config/config.schema.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { ProviderOverrides } from "./choose-provider.types.ts";

export function chooseProvider(
  config: Config["llm"],
  overrides: ProviderOverrides,
  env: NodeJS.ProcessEnv,
): Result<ResolvedPreset, CliError> {
  const provider = overrides.provider ?? config.provider;
  // The model in the file belongs to the provider in the file.
  const configModel = provider === config.provider ? config.model : undefined;
  const preset = resolvePreset(provider, overrides.model ?? configModel, env);
  return preset.ok ? preset : err({ code: "config", message: preset.error.message });
}
