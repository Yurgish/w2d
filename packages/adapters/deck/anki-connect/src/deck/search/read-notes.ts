import type { DeckError, Result } from "@w2d/core";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import type { AnkiDeps } from "#deck/connect-deck.types.ts";
import { deckQuery } from "./deck-query.ts";
import { findNotes } from "./find-notes.ts";
import type { FoundNote } from "./found-note.types.ts";

/** All notes of this type in the deck. Changes nothing in Anki. */
export async function readNotes(
  options: AnkiConnectOptions,
  noteType: string,
  deps: AnkiDeps = {},
): Promise<Result<readonly FoundNote[], DeckError>> {
  const { deck, ...server } = AnkiConnectOptions.parse(options);
  return findNotes({ ...server, ...deps }, deckQuery(deck, [noteType]));
}
