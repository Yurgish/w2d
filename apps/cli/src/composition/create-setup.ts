import type { Result } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { runSetup } from "#commands/setup/run-setup.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { createSetupDeps } from "./create-setup-deps.ts";
import type { Environment } from "./environment/environment.types.ts";

/** The result asks the questions; `current` gives the suggested answers. */
export function createSetup(
  environment: Environment,
  terminal: Terminal,
): (current: Config | undefined) => Promise<Result<Config, CliError>> {
  return (current) =>
    runSetup(environment.configPath, current, createSetupDeps(environment, terminal));
}
