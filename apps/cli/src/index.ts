#!/usr/bin/env node
import { readClipboard } from "#adapters/clipboard/read-clipboard.ts";
import { readImageFile } from "#adapters/image-file/read-image-file.ts";
import { createTerminal } from "#adapters/terminal/create-terminal.ts";
import { openPage } from "#adapters/terminal/open-page.ts";
import { showOutput } from "#adapters/terminal/show-output.ts";
import { readListText } from "#adapters/word-list/read-list-text.ts";
import { createProgram } from "#commands/create-program.ts";
import { configureAudio } from "#composition/config/configure-audio.ts";
import { configureCards } from "#composition/config/configure-cards.ts";
import { configureDeck } from "#composition/config/configure-deck.ts";
import { configureModel } from "#composition/config/configure-model.ts";
import { configurePiper } from "#composition/config/configure-piper.ts";
import { createAdd } from "#composition/create-add.ts";
import { createSetup } from "#composition/create-setup.ts";
import { readEnvironment } from "#composition/environment/read-environment.ts";
import { readImageText } from "#composition/image/read-image-text.ts";
import { migrate } from "#composition/migrate/migrate.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { errorMessage } from "#shared/error-message.ts";

try {
  const environment = readEnvironment();
  const terminal = createTerminal();
  const program = createProgram({
    configPath: environment.configPath,
    configureAudio: (request) => configureAudio(request, environment, terminal),
    configureCards: (request) => configureCards(request, environment, terminal),
    configureDeck: (request) => configureDeck(request, environment, terminal),
    configureModel: (request) => configureModel(request, environment, terminal),
    configurePiper: (request) => configurePiper(request, environment, terminal),
    logPath: environment.logPath,
    migrate: (request) => migrate(request, environment, terminal),
    openFile: (path) => openPage(path, environment.platform),
    prepareAdd: (overrides) => createAdd(overrides, environment, terminal),
    readClipboard: () => readClipboard(environment.platform),
    readImageFile,
    readImageText: (image) => readImageText(image, environment, terminal),
    readText: (path) => readListText(path, process.stdin),
    setup: createSetup(environment, terminal),
    show: showOutput,
    terminal,
  });
  await program.parseAsync();
} catch (error) {
  showOutput(describeFailure(errorMessage(error)));
}
