import { createVocabNoteType, openDeck } from "@w2d/deck-anki-connect";
import { createOpenAiCompatible, listModels } from "@w2d/llm-openai-compatible";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { deckName } from "#adapters/config-file/deck-name.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { terminalProgress } from "#adapters/terminal/terminal-progress.ts";
import type { AddWordDeps } from "#commands/add/add-word.types.ts";
import { diagnoseDeckError } from "./anki/diagnose-deck-error.ts";
import { createSources } from "./create-sources.ts";
import type { Environment } from "./environment/environment.types.ts";
import type { ChosenProvider } from "./provider/choose-provider.types.ts";
import { diagnoseLlmError } from "./provider/diagnose-llm-error.ts";

export function createAddWordDeps(
  config: Config,
  provider: ChosenProvider,
  environment: Environment,
  terminal: Terminal,
): AddWordDeps {
  const { anki, note, cards, pronunciation } = config;
  const { nativeLang, learningLang } = config.profile;
  const { env } = environment;
  const profile = { nativeLang, learningLangs: [learningLang] };
  const llm = createOpenAiCompatible(provider.options, { apiKey: provider.apiKey });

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
        { ...anki, deck: deckName(config, env) },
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
