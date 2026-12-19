import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { createKeyringStore } from "@w2d/platform-node";
import { openLog } from "#adapters/attempt-log/open-log.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { PreparedAdd, ProviderOverrides } from "#commands/add/add-word.types.ts";
import { recordAttempt } from "#commands/add/record-attempt.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { FIRST_RUN } from "#present/first-run.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { createAddWordDeps } from "./create-add-word-deps.ts";
import { createSetup } from "./create-setup.ts";
import type { Environment } from "./environment/environment.types.ts";
import { chooseProvider } from "./provider/choose-provider.ts";

/** Reads the settings once, so the result can add many words. */
export async function createAdd(
  overrides: ProviderOverrides,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<PreparedAdd, CliError>> {
  const config = await readConfig(environment, terminal);
  if (!config.ok) {
    return config;
  }
  const { profile, llm, pronunciation, log } = config.value;

  const provider = await chooseProvider(llm, overrides, environment.env, createKeyringStore());
  if (!provider.ok) {
    return provider;
  }

  const deps = createAddWordDeps(config.value, provider.value, environment, terminal);
  const settings = {
    ...profile,
    provider: provider.value.provider,
    model: provider.value.options.model,
    transcription: pronunciation.transcription,
    sources: deps.pronunciation.sources.map(({ name }) => name),
  };
  const attemptLog = await openLog(environment.logPath, log.limit, (error) =>
    terminal.warn(describeCliError(error)),
  );
  return ok({
    add: (input) => recordAttempt(input, deps, settings, attemptLog),
    isLogged: log.limit > 0,
  });
}

async function readConfig(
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
