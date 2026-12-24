import type { Result } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { deckName, withDeck } from "#adapters/config-file/deck-name.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AnkiSetupDeps } from "./anki-setup.types.ts";
import { askDeck } from "./ask-deck.ts";
import { waitForAnki } from "./wait-for-anki.ts";

/** Offers the decks of Anki if it answers, else the name is typed; then saves the answer. */
export async function chooseDeck(
  path: string,
  config: Config,
  current: Config | undefined,
  deps: AnkiSetupDeps,
): Promise<Result<Config, CliError>> {
  const isReady = await waitForAnki(config.anki, deps);
  const deck = await askDeck(deps.terminal, {
    learningLang: config.profile.learningLang,
    // Without `anki.deck` the notes went to the deck of the old pair of languages.
    current: current && deckName(current),
    decks: isReady ? await deps.listDecks(config.anki) : undefined,
  });
  if (!deck.ok) {
    return deck;
  }
  return updateConfigFile(path, (file) => withDeck(file, deck.value));
}
