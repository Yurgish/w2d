import { setTimeout } from "node:timers/promises";
import type { LlmProvider, Result } from "@w2d/core";
import { ok, paceLlm } from "@w2d/core";
import { createOpenAiCompatible } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { openLog } from "#adapters/attempt-log/open-log.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { deckName } from "#adapters/config-file/deck-name.ts";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import { readInstallId } from "#adapters/install-id/read-install-id.ts";
import { openLeftWords } from "#adapters/left-words/open-left-words.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { AddOverrides, PreparedAdd } from "#commands/add/add-word.types.ts";
import { addList } from "#commands/add/list/add-list.ts";
import { recordAttempt } from "#commands/add/record-attempt.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { FIRST_RUN } from "#present/first-run.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadDeckSettings } from "./anki/load-deck-settings.ts";
import { openCards } from "./cards/open-cards.ts";
import { createAddWordDeps } from "./create-add-word-deps.ts";
import { createFormatList } from "./create-format-list.ts";
import { createSetup } from "./create-setup.ts";
import { createSources } from "./create-sources.ts";
import type { Environment } from "./environment/environment.types.ts";
import { chooseProvider } from "./provider/choose-provider.ts";

/** Reads the settings once, so the result can add many words. */
export async function createAdd(
  overrides: AddOverrides,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<PreparedAdd, CliError>> {
  const config = await readConfig(environment, terminal);
  if (!config.ok) {
    return config;
  }
  const { profile, pronunciation, log } = config.value;

  const provider = await chooseProvider(
    config.value.llm,
    overrides,
    environment.env,
    createKeyringStore(),
  );
  if (!provider.ok) {
    return provider;
  }

  const { options, apiKey, limits } = provider.value;
  const llm = createOpenAiCompatible(options, { apiKey });
  const installId = await readInstallId(environment.installIdPath);
  const { piperFolder } = environment;
  const { sources, notReady } = createSources(pronunciation, profile.learningLang, {
    installId,
    piperFolder,
  });
  if (notReady.includes("piper")) {
    terminal.warn(describeCliError({ code: "piper_not_ready" }));
  }
  const run = {
    config: config.value,
    deckSettings: await loadDeckSettings(config.value, environment),
    deck: overrides.deck ?? deckName(config.value),
    sources,
    provider: provider.value,
    environment,
  };
  const createDeps = (usedLlm: LlmProvider, usedTerminal: Terminal) =>
    createAddWordDeps(run, usedLlm, usedTerminal);
  const deps = createDeps(llm, terminal);
  const settings = {
    ...profile,
    provider: provider.value.provider,
    model: options.model,
    transcription: pronunciation.transcription,
    sources: deps.pronunciation.sources.map(({ name }) => name),
  };
  const attemptLog = await openLog(environment.logPath, log.limit, (error) =>
    terminal.warn(describeCliError(error)),
  );
  const leftWords = openLeftWords(environment.leftWordsPath);
  return ok({
    add: (input) => recordAttempt(input, deps, settings, attemptLog),
    addList: (words, parallel = limits.parallel) =>
      addList(words, {
        parallel,
        user: deps.user,
        terminal,
        looksUpAudio: deps.pronunciation.sources.length > 0,
        leftWords,
        async checkDeck() {
          const deck = await deps.openDeck();
          return deck.ok ? undefined : deps.diagnose.deckError(deck.error);
        },
        createAdd(pause) {
          const paced = paceLlm(llm, limits, { wait: (ms) => setTimeout(ms), pause });
          const listDeps = createDeps(paced, withoutProgress(terminal));
          return (word, user) => recordAttempt(word, { ...listDeps, user }, settings, attemptLog);
        },
      }),
    formatList: createFormatList(llm, limits, deps.profile, { terminal, diagnose: deps.diagnose }),
    findLeftWords: () => leftWords.list(),
    isLogged: log.limit > 0,
    async hasOldCards() {
      const cards = await openCards(config.value, environment);
      const installed = await cards.check();
      return installed.ok && installed.value.state === "outdated";
    },
    suggestsVoice: !sources.some(({ name }) => name === "piper"),
  });
}

/** A list shows one counter instead of the progress of each word. */
function withoutProgress(terminal: Terminal): Terminal {
  return { ...terminal, withProgress: (_message, task) => task() };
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
