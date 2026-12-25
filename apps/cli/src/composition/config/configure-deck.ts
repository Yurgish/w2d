import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { deckName, normalizeDeckName, withDeck } from "#adapters/config-file/deck-name.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { DeckRequest } from "#commands/config/deck/deck-request.types.ts";
import { chooseDeck } from "#commands/setup/anki/choose-deck.ts";
import { createSetupDeps } from "#composition/create-setup-deps.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadSettings } from "./load-settings.ts";

/** `w2d config deck`: the question of setup about the deck, or a name for scripts. */
export async function configureDeck(
  { deck }: DeckRequest,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<ConfigOutcome, CliError>> {
  const { configPath } = environment;
  const config = await loadSettings(configPath);
  if (!config.ok) {
    return config;
  }
  if (deck === undefined) {
    const deps = createSetupDeps(environment, terminal);
    const chosen = await chooseDeck(configPath, config.value, config.value, deps);
    return chosen.ok ? ok({ kind: "deck", deck: deckName(chosen.value) }) : chosen;
  }
  const name = normalizeDeckName(deck);
  if (name === undefined) {
    return err({ code: "deck_name_empty" });
  }
  const saved = await updateConfigFile(configPath, (file) => withDeck(file, name));
  return saved.ok ? ok({ kind: "deck", deck: name }) : saved;
}
