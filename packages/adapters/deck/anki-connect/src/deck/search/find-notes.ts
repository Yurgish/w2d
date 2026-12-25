import type { DeckError, Result } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { FoundNote } from "./found-note.types.ts";
import { getNotes } from "./get-notes.ts";

export async function findNotes(
  connection: AnkiConnection,
  query: string,
): Promise<Result<readonly FoundNote[], DeckError>> {
  const ids = await callAnki(connection, "findNotes", { query }, z.array(z.number()));
  return ids.ok ? getNotes(connection, ids.value) : ids;
}
