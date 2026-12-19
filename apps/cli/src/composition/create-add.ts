import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { createVocabNoteType, openDeck } from "@w2d/deck-anki-connect";
import { createOpenAiCompatible, listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import type { AddWordDeps } from "#add/add-word.types.ts";
import type { PreparedAdd } from "#command/command.types.ts";
import type { Config } from "#config/config.schema.ts";
import { deckName } from "#config/deck-name.ts";
import { loadConfig } from "#config/load-config.ts";
import type { AttemptSettings } from "#log/attempt.schema.ts";
import { openLog } from "#log/open-log.ts";
import { recordAttempt } from "#log/record-attempt.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Terminal } from "#terminal/terminal.types.ts";
import { chooseProvider } from "./choose-provider.ts";
import type { ProviderOverrides } from "./choose-provider.types.ts";
import { createSetup } from "./create-setup.ts";
import { createSources } from "./create-sources.ts";
import { diagnoseDeckError } from "./diagnose-deck-error.ts";
import { diagnoseLlmError } from "./diagnose-llm-error.ts";
import type { Environment } from "./environment.types.ts";

/** Reads the settings once, so the result can add many words. */
export async function createAdd(
  overrides: ProviderOverrides,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<PreparedAdd, CliError>> {
  const { env, logPath } = environment;
  const config = await readConfig(environment, terminal);
  if (!config.ok) {
    return config;
  }
  const { profile, llm, anki, note, cards, pronunciation } = config.value;

  const provider = await chooseProvider(llm, overrides, env, createKeyringStore());
  if (!provider.ok) {
    return provider;
  }
  const { apiKey, options } = provider.value;

  const deck = deckName(config.value, env);
  const sources = createSources(pronunciation, profile.learningLang);
  const ai = createOpenAiCompatible(options, { apiKey });
  const learner = { nativeLang: profile.nativeLang, learningLangs: [profile.learningLang] };
  const deps: AddWordDeps = {
    profile: learner,
    llm: ai,
    prompt: analyzePrompt,
    diagnoseLlmError: (error) =>
      terminal.withProgress("Checking what went wrong", () =>
        diagnoseLlmError(error, provider.value, listModels),
      ),
    pronunciation: {
      sources,
      style: pronunciation.transcription,
      matcher: { llm: ai, prompt: matchPrompt },
    },
    terminal,
    openDeck: () =>
      openDeck(
        { ...anki, deck },
        { noteType: createVocabNoteType(cards), profile: learner, note },
        { apiKey: env.W2D_ANKI_API_KEY },
      ),
    diagnoseDeckError: (error) => diagnoseDeckError(error, anki.url, environment),
  };

  const settings: AttemptSettings = {
    ...profile,
    provider: overrides.provider ?? llm.provider,
    model: options.model,
    transcription: pronunciation.transcription,
    sources: sources.map(({ name }) => name),
  };
  const log = await openLog(logPath, config.value.log.limit, (message) => terminal.warn(message));

  return ok({
    add: (input) => recordAttempt(input, deps, settings, log),
    config: config.value,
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
  terminal.info("First run: a few questions, then the word is added");
  return createSetup(environment, terminal)(undefined);
}
