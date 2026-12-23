import { createLameEncoder } from "@w2d/audio-lame";
import type { LlmProvider, WordSource } from "@w2d/core";
import { createVocabNoteType, openDeck } from "@w2d/deck-anki-connect";
import { listModels } from "@w2d/llm-openai-compatible";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { terminalProgress } from "#adapters/terminal/terminal-progress.ts";
import type { AddWordDeps } from "#commands/add/add-word.types.ts";
import { diagnoseDeckError } from "./anki/diagnose-deck-error.ts";
import type { Environment } from "./environment/environment.types.ts";
import type { ChosenProvider } from "./provider/choose-provider.types.ts";
import { diagnoseLlmError } from "./provider/diagnose-llm-error.ts";

/** What stays the same for every word of a run. */
interface AddRun {
  readonly config: Config;
  /** The flag, the environment, or the settings. */
  readonly deck: string;
  readonly sources: WordSource[];
  readonly provider: ChosenProvider;
  readonly environment: Environment;
}

export function createAddWordDeps(
  { config, deck, sources, provider, environment }: AddRun,
  llm: LlmProvider,
  terminal: Terminal,
): AddWordDeps {
  const { anki, note, cards, pronunciation } = config;
  const { nativeLang, learningLang } = config.profile;
  const { env } = environment;
  const profile = { nativeLang, learningLangs: [learningLang] };

  return {
    profile,
    llm,
    prompt: analyzePrompt,
    pronunciation: {
      sources,
      style: pronunciation.transcription,
      matcher: { llm, prompt: matchPrompt },
      encoder: createLameEncoder(),
    },
    user: terminalChoice(terminal),
    progress: terminalProgress(terminal),
    openDeck: () =>
      openDeck(
        { ...anki, deck },
        { noteType: createVocabNoteType(cards), profile, note },
        { apiKey: env.W2D_ANKI_API_KEY },
      ),
    diagnose: {
      llmError: (error) =>
        terminal.withProgress("Checking what went wrong", () =>
          diagnoseLlmError(error, provider, listModels),
        ),
      deckError: (error) => diagnoseDeckError(error, anki.url, environment),
    },
  };
}
