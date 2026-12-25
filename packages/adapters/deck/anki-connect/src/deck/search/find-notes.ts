import type { DeckError, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { FoundNote } from "./found-note.types.ts";

/** Anki does nothing else while it answers, so one answer must not be too long. */
const PORTION = 100;

const Notes = z.array(
  z.object({
    noteId: z.number(),
    tags: z.array(z.string()),
    fields: z.record(z.string(), z.object({ value: z.string() })),
  }),
);

export async function findNotes(
  connection: AnkiConnection,
  query: string,
): Promise<Result<readonly FoundNote[], DeckError>> {
  const ids = await callAnki(connection, "findNotes", { query }, z.array(z.number()));
  if (!ids.ok) {
    return ids;
  }

  const found: FoundNote[] = [];
  for (let start = 0; start < ids.value.length; start += PORTION) {
    const portion = ids.value.slice(start, start + PORTION);
    const notes = await callAnki(connection, "notesInfo", { notes: portion }, Notes);
    if (!notes.ok) {
      return notes;
    }
    found.push(
      ...notes.value.map(({ noteId, tags, fields }) => ({
        id: noteId,
        tags,
        fields: Object.fromEntries(
          Object.entries(fields).map(([name, { value }]) => [name, value]),
        ),
      })),
    );
  }
  return ok(found);
}
