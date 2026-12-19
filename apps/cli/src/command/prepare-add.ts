import { createVocabNoteType, openDeck } from "@w2d/anki";
import type { Result, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { createOpenAiCompatible, listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { matchPrompt } from "@w2d/prompts";
import type { AddWordDeps } from "../add/add-word.types.ts";
import { currentSystem } from "../anki/current-system.ts";
import { explainAnkiError } from "../anki/explain-anki-error.ts";
import { findAnkiProblem } from "../anki/find-anki-problem.ts";
import type { Config } from "../config/config.schema.ts";
import { configPath, logPath } from "../config/config-path.ts";
import { deckName } from "../config/deck-name.ts";
import { loadConfig } from "../config/load-config.ts";
import type { AttemptSettings } from "../log/attempt.schema.ts";
import { openLog } from "../log/open-log.ts";
import { recordAttempt } from "../log/record-attempt.ts";
import { createSources } from "../pronunciation/create-sources.ts";
import { chooseProvider } from "../provider/choose-provider.ts";
import type { ProviderOverrides } from "../provider/choose-provider.types.ts";
import { explainLlmError } from "../provider/explain-llm-error.ts";
import { runSetup } from "../setup/run-setup.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { openPage } from "../terminal/open-page.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { PreparedAdd } from "./command.types.ts";

/** Reads the settings once, so the result can add many words. */
export async function prepareAdd(
  overrides: ProviderOverrides,
  terminal: Terminal,
): Promise<Result<PreparedAdd, CliError>> {
  const { env, platform } = process;
  const secrets = createKeyringStore();
  const config = await readConfig(configPath(env, platform), terminal, secrets);
  if (!config.ok) {
    return config;
  }
  const { profile, llm, anki, note, cards, pronunciation } = config.value;

  const provider = await chooseProvider(llm, overrides, env, secrets);
  if (!provider.ok) {
    return provider;
  }
  const { apiKey, options } = provider.value;

  const deck = deckName(config.value, env);
  const sources = createSources(pronunciation, profile.learningLang);
  const ai = createOpenAiCompatible(options, { apiKey });
  const deps: AddWordDeps = {
    profile: { nativeLang: profile.nativeLang, learningLangs: [profile.learningLang] },
    noteOptions: note,
    llm: ai,
    explainLlmError: (error) =>
      terminal.withProgress("Checking what went wrong", () =>
        explainLlmError(error, provider.value, listModels),
      ),
    pronunciation: {
      sources,
      style: pronunciation.transcription,
      matcher: { llm: ai, prompt: matchPrompt },
    },
    terminal,
    async openDeck() {
      const opened = await openDeck({ ...anki, deck }, createVocabNoteType(cards), {
        apiKey: env.W2D_ANKI_API_KEY,
      });
      return opened.ok
        ? opened
        : err({
            code: "anki",
            message: explainAnkiError(opened.error, anki.url, currentSystem()).message,
          });
    },
  };

  const settings: AttemptSettings = {
    ...profile,
    provider: overrides.provider ?? llm.provider,
    model: options.model,
    transcription: pronunciation.transcription,
    sources: sources.map(({ name }) => name),
  };
  const log = await openLog(logPath(env, platform), config.value.log.limit, (message) =>
    terminal.warn(message),
  );

  return ok({
    add: (input) => recordAttempt(input, deps, settings, log),
    config: config.value,
  });
}

async function readConfig(
  path: string,
  terminal: Terminal,
  secrets: SecretStore,
): Promise<Result<Config, CliError>> {
  const loaded = await loadConfig(path);
  if (!loaded.ok) {
    return loaded;
  }
  if (loaded.value) {
    return ok(loaded.value);
  }
  terminal.info("First run: a few questions, then the word is added");
  return runSetup(path, undefined, {
    terminal,
    secrets,
    env: process.env,
    listModels,
    findAnkiProblem,
    openPage,
  });
}
