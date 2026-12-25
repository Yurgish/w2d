import type { DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiDeps } from "./connect-deck.types.ts";

/** A deck with a lot of audio takes minutes. `fetch` of Node does not wait longer than this. */
const EXPORT_TIMEOUT_MS = 300_000;

/** Anki writes the file itself, so `path` must be a full path on its computer. */
export async function exportDeck(
  options: AnkiConnectOptions,
  path: string,
  deps: AnkiDeps = {},
): Promise<Result<undefined, DeckError>> {
  const { deck, ...server } = AnkiConnectOptions.parse(options);
  const connection = {
    ...server,
    ...deps,
    timeoutMs: Math.max(server.timeoutMs, EXPORT_TIMEOUT_MS),
  };
  const params = { deck, path, includeSched: true };
  const exported = await callAnki(connection, "exportPackage", params, z.boolean());
  if (!exported.ok) {
    return exported;
  }
  return exported.value
    ? ok(undefined)
    : err({ code: "rejected", message: `Anki did not save a copy of the deck "${deck}"` });
}
