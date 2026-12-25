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
    // Old versions of the add-on do not give them.
    cards: z.array(z.number()).default([]),
  }),
);

export async function getNotes(
  connection: AnkiConnection,
  ids: readonly number[],
): Promise<Result<readonly FoundNote[], DeckError>> {
  const found: FoundNote[] = [];
  for (let start = 0; start < ids.length; start += PORTION) {
    const portion = ids.slice(start, start + PORTION);
    const notes = await callAnki(connection, "notesInfo", { notes: portion }, Notes);
    if (!notes.ok) {
      return notes;
    }
    found.push(
      ...notes.value.map(({ noteId, fields, ...note }) => ({
        ...note,
        id: noteId,
        fields: Object.fromEntries(
          Object.entries(fields).map(([name, { value }]) => [name, value]),
        ),
      })),
    );
  }
  return ok(found);
}
