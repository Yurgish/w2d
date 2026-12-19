#!/usr/bin/env node
import { createTerminal } from "#adapters/terminal/create-terminal.ts";
import { showOutput } from "#adapters/terminal/show-output.ts";
import { createProgram } from "#commands/create-program.ts";
import { createAdd } from "#composition/create-add.ts";
import { createSetup } from "#composition/create-setup.ts";
import { errorMessage } from "#shared/error-message.ts";
import { loadRepoEnv } from "./composition/environment/load-repo-env.ts";
import { readEnvironment } from "./composition/environment/read-environment.ts";
import { describeFailure } from "./present/errors/describe-failure.ts";

try {
  loadRepoEnv();
  const environment = readEnvironment();
  const terminal = createTerminal();
  const program = createProgram({
    configPath: environment.configPath,
    logPath: environment.logPath,
    prepareAdd: (overrides) => createAdd(overrides, environment, terminal),
    setup: createSetup(environment, terminal),
    show: showOutput,
  });
  await program.parseAsync();
} catch (error) {
  showOutput(describeFailure(errorMessage(error)));
}
