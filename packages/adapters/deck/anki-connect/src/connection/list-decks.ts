import type { DeckError, Result } from "@w2d/core";
import { z } from "zod";
import type { AnkiDeps } from "#deck/connect-deck.types.ts";
import { AnkiConnectOptions } from "./anki-connect-options.schema.ts";
import { callAnki } from "./call-anki.ts";

/** Names of all decks, nested ones with `::`. Changes nothing in Anki. */
export async function listDecks(
  options: AnkiConnectOptions = {},
  deps: AnkiDeps = {},
): Promise<Result<readonly string[], DeckError>> {
  const { url, timeoutMs } = AnkiConnectOptions.parse(options);
  return callAnki({ url, timeoutMs, ...deps }, "deckNames", {}, z.array(z.string()));
}
