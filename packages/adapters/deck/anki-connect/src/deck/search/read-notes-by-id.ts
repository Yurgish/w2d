import type { DeckError, Result } from "@w2d/core";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import type { AnkiDeps } from "#deck/connect-deck.types.ts";
import type { FoundNote } from "./found-note.types.ts";
import { getNotes } from "./get-notes.ts";

/** Without the notes that are not in Anki any more. Changes nothing there. */
export async function readNotesById(
  options: AnkiConnectOptions,
  ids: readonly number[],
  deps: AnkiDeps = {},
): Promise<Result<readonly FoundNote[], DeckError>> {
  return getNotes({ ...AnkiConnectOptions.parse(options), ...deps }, ids);
}
