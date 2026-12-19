import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { createVocabNoteType, openDeck } from "@w2d/deck-anki-connect";
import { createOpenAiCompatible } from "@w2d/llm-openai-compatible";
import { matchPrompt } from "@w2d/prompts";
import type { AddWordDeps } from "#add/add-word.types.ts";
import type { Config } from "#config/config.schema.ts";
import { configPath, logPath } from "#config/config-path.ts";
import { createConfig } from "#config/create-config.ts";
import { deckName } from "#config/deck-name.ts";
import { loadConfig } from "#config/load-config.ts";
import type { AttemptSettings } from "#log/attempt.schema.ts";
import { openLog } from "#log/open-log.ts";
import { recordAttempt } from "#log/record-attempt.ts";
import { createSources } from "#pronunciation/create-sources.ts";
import { chooseProvider } from "#provider/choose-provider.ts";
import type { ProviderOverrides } from "#provider/choose-provider.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Terminal } from "#terminal/terminal.types.ts";
import type { PreparedAdd } from "./command.types.ts";

/** Reads the settings once, so the result can add many words. */
export async function prepareAdd(
  overrides: ProviderOverrides,
  terminal: Terminal,
): Promise<Result<PreparedAdd, CliError>> {
  const { env, platform } = process;
  const config = await readConfig(configPath(env, platform), terminal);
  if (!config.ok) {
    return config;
  }
  const { profile, llm, anki, note, cards, pronunciation } = config.value;

  const provider = chooseProvider(llm, overrides, env);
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

async function readConfig(path: string, terminal: Terminal): Promise<Result<Config, CliError>> {
  const loaded = await loadConfig(path);
  if (!loaded.ok) {
    return loaded;
  }
  return loaded.value ? ok(loaded.value) : createConfig(path, terminal);
}
