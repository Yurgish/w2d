import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { createSetup } from "#composition/create-setup.ts";
import type { Environment } from "#composition/environment.types.ts";
import { loadConfig } from "#config/load-config.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Terminal } from "#terminal/terminal.types.ts";

/** Returns where the settings were saved. */
export async function startSetup(
  environment: Environment,
  terminal: Terminal,
): Promise<Result<string, CliError>> {
  const { configPath } = environment;
  const current = await loadConfig(configPath);
  if (!current.ok) {
    return current;
  }
  const saved = await createSetup(environment, terminal)(current.value);
  return saved.ok ? ok(configPath) : saved;
}
