import { AnkiConnectOptions } from "@w2d/deck-anki-connect";
import { z } from "zod";
import { TEST_DECK } from "./sandbox.ts";

const Reply = z.object({ error: z.string().nullable() });

/**
 * Deletes the deck with all its cards. It is here and not in `@w2d/deck-anki-connect`,
 * and takes no deck name, so that the program itself can never delete cards.
 */
export async function deleteTestDeck(
  url: string | undefined,
  key: string | undefined,
  fetch = globalThis.fetch,
): Promise<void> {
  const server = AnkiConnectOptions.parse({ url });
  const response = await fetch(server.url, {
    method: "POST",
    body: JSON.stringify({
      action: "deleteDecks",
      version: 6,
      params: { decks: [TEST_DECK], cardsToo: true },
      ...(key && { key }),
    }),
    signal: AbortSignal.timeout(server.timeoutMs),
  });
  const { error } = Reply.parse(await response.json());
  if (error !== null) {
    throw new Error(error);
  }
}
