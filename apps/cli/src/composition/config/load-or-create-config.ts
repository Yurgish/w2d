import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { createSetup } from "#composition/create-setup.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import { FIRST_RUN } from "#present/first-run.ts";
import type { CliError } from "#shared/cli-error.types.ts";

/** On the first run there are no settings yet, so it asks for them. */
export async function loadOrCreateConfig(
  environment: Environment,
  terminal: Terminal,
): Promise<Result<Config, CliError>> {
  const loaded = await loadConfig(environment.configPath);
  if (!loaded.ok) {
    return loaded;
  }
  if (loaded.value) {
    return ok(loaded.value);
  }
  terminal.info(FIRST_RUN);
  return createSetup(environment, terminal)(undefined);
}
