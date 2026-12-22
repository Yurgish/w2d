import type { LlmProvider } from "@w2d/core";
import { createVocabNoteType, openDeck } from "@w2d/deck-anki-connect";
import { listModels } from "@w2d/llm-openai-compatible";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { terminalProgress } from "#adapters/terminal/terminal-progress.ts";
import type { AddWordDeps } from "#commands/add/add-word.types.ts";
import { diagnoseDeckError } from "./anki/diagnose-deck-error.ts";
import { createSources } from "./create-sources.ts";
import type { Environment } from "./environment/environment.types.ts";
import type { ChosenProvider } from "./provider/choose-provider.types.ts";
import { diagnoseLlmError } from "./provider/diagnose-llm-error.ts";

/** `deck` is the name for this run: the flag, the environment, or the settings. */
export function createAddWordDeps(
  config: Config,
  deck: string,
  provider: ChosenProvider,
  llm: LlmProvider,
  environment: Environment,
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
      sources: createSources(pronunciation, learningLang),
      style: pronunciation.transcription,
      matcher: { llm, prompt: matchPrompt },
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
