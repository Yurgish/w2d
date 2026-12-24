import { listDecks } from "@w2d/deck-anki-connect";
import { listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { openPage } from "#adapters/terminal/open-page.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { SetupDeps } from "#commands/setup/setup.types.ts";
import { findAnkiProblem } from "./anki/find-anki-problem.ts";
import type { Environment } from "./environment/environment.types.ts";
import { createPiperDeps } from "./piper/create-piper-deps.ts";

/** For setup and for the `config` commands that ask a part of its questions. */
export function createSetupDeps(environment: Environment, terminal: Terminal): SetupDeps {
  const { env, platform } = environment;
  return {
    terminal,
    secrets: createKeyringStore(),
    env,
    listModels,
    findAnkiProblem: (anki) => findAnkiProblem(anki, environment),
    async listDecks(anki) {
      const decks = await listDecks(anki, { apiKey: env.W2D_ANKI_API_KEY });
      return decks.ok ? decks.value : undefined;
    },
    openPage: (url) => openPage(url, platform),
    piper: createPiperDeps(environment, terminal),
  };
}
