import { createVocabNoteType, openDeck } from "@w2d/anki";
import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { createOpenAiCompatible } from "@w2d/llm-openai-compatible";
import { addWord } from "../add/add-word.ts";
import type { AddWordDeps } from "../add/add-word.types.ts";
import type { Config } from "../config/config.schema.ts";
import { configPath } from "../config/config-path.ts";
import { createConfig } from "../config/create-config.ts";
import { deckName } from "../config/deck-name.ts";
import { loadConfig } from "../config/load-config.ts";
import { createSources } from "../pronunciation/create-sources.ts";
import { chooseProvider } from "../provider/choose-provider.ts";
import type { ProviderOverrides } from "../provider/choose-provider.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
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

  const deck = deckName(config.value);
  const deps: AddWordDeps = {
    profile: { nativeLang: profile.nativeLang, learningLangs: [profile.learningLang] },
    noteOptions: note,
    llm: createOpenAiCompatible(options, { apiKey }),
    pronunciation: {
      sources: createSources(pronunciation, profile.learningLang),
      style: pronunciation.transcription,
    },
    terminal,
    openDeck: () =>
      openDeck({ ...anki, deck }, createVocabNoteType(cards), { apiKey: env.W2D_ANKI_API_KEY }),
  };

  return ok({ add: (input) => addWord(input, deps), config: config.value });
}

async function readConfig(path: string, terminal: Terminal): Promise<Result<Config, CliError>> {
  const loaded = await loadConfig(path);
  if (!loaded.ok) {
    return loaded;
  }
  return loaded.value ? ok(loaded.value) : createConfig(path, terminal);
}
