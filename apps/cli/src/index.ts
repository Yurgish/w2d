#!/usr/bin/env node
import { createTerminal } from "#adapters/terminal/create-terminal.ts";
import { openPage } from "#adapters/terminal/open-page.ts";
import { showOutput } from "#adapters/terminal/show-output.ts";
import { readListText } from "#adapters/word-list/read-list-text.ts";
import { createProgram } from "#commands/create-program.ts";
import { createAdd } from "#composition/create-add.ts";
import { createSetup } from "#composition/create-setup.ts";
import { readEnvironment } from "#composition/environment/read-environment.ts";
import { configurePiper } from "#composition/piper/configure-piper.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { errorMessage } from "#shared/error-message.ts";

try {
  const environment = readEnvironment();
  const terminal = createTerminal();
  const program = createProgram({
    configPath: environment.configPath,
    configurePiper: (request) => configurePiper(request, environment, terminal),
    logPath: environment.logPath,
    openFile: (path) => openPage(path, environment.platform),
    prepareAdd: (overrides) => createAdd(overrides, environment, terminal),
    readText: (path) => readListText(path, process.stdin),
    setup: createSetup(environment, terminal),
    show: showOutput,
    terminal,
  });
  await program.parseAsync();
} catch (error) {
  showOutput(describeFailure(errorMessage(error)));
}
