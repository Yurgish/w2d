import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import type { CliError } from "#shared/cli-error.types.ts";

/** A `config` command changes settings that setup made, so without them it stops. */
export async function loadSettings(path: string): Promise<Result<Config, CliError>> {
  const config = await loadConfig(path);
  if (!config.ok) {
    return config;
  }
  return config.value === undefined ? err({ code: "settings_missing" }) : ok(config.value);
}
