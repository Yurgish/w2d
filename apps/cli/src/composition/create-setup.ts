import type { Result } from "@w2d/core";
import { listDecks } from "@w2d/deck-anki-connect";
import { listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { openPage } from "#adapters/terminal/open-page.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { runSetup } from "#commands/setup/run-setup.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { findAnkiProblem } from "./anki/find-anki-problem.ts";
import type { Environment } from "./environment/environment.types.ts";
import { createPiperDeps } from "./piper/create-piper-deps.ts";

/** The result asks the questions; `current` gives the suggested answers. */
export function createSetup(
  environment: Environment,
  terminal: Terminal,
): (current: Config | undefined) => Promise<Result<Config, CliError>> {
  const { env, platform, configPath } = environment;
  return (current) =>
    runSetup(configPath, current, {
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
    });
}
