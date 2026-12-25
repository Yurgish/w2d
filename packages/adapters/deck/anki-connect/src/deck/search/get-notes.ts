import type { DeckError, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import type { FoundNote } from "./found-note.types.ts";

/** Anki does nothing else while it answers, so one answer must not be too long. */
const PORTION = 100;

const Note = z.object({
  noteId: z.number(),
  tags: z.array(z.string()),
  fields: z.record(z.string(), z.object({ value: z.string() })),
  // Old versions of the add-on do not give them.
  cards: z.array(z.number()).default([]),
});
/** The answer for a note that is not in Anki. */
const NoNote = z.strictObject({}).transform(() => undefined);
const Notes = z.array(z.union([NoNote, Note]));

/** Leaves out the notes that are not in Anki. */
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
    found.push(...notes.value.flatMap((note) => (note ? toFoundNote(note) : [])));
  }
  return ok(found);
}

function toFoundNote({ noteId, fields, ...note }: z.infer<typeof Note>): FoundNote {
  return {
    ...note,
    id: noteId,
    fields: Object.fromEntries(Object.entries(fields).map(([name, { value }]) => [name, value])),
  };
}
