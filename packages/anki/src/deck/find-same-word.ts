import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "../connection/call-anki.ts";
import type { AnkiConnection, AnkiError } from "../connection/call-anki.types.ts";
import { htmlToLines } from "../format/html-to-lines.ts";
import { splitTranslations } from "../format/split-translations.ts";
import type { NoteDraft } from "../note/build-note.types.ts";
import type { ExistingNote } from "./open-deck.types.ts";

const Field = z.object({ value: z.string() });
const Notes = z.array(
  z.object({
    noteId: z.number(),
    tags: z.array(z.string()),
    fields: z.object({ Word: Field, Translation: Field }).catchall(Field),
  }),
);

export async function findSameWord(
  connection: AnkiConnection,
  deck: string,
  noteType: string,
  { fields }: NoteDraft,
): Promise<Result<readonly ExistingNote[], AnkiError>> {
  const query = [
    `deck:"${escapeSearch(deck)}"`,
    // The search includes nested decks, but the duplicate check does not.
    `-deck:"${escapeSearch(`${deck}::`)}*"`,
    `note:"${escapeSearch(noteType)}"`,
    `Word:"${escapeSearch(fields.Word)}"`,
  ];
  const ids = await callAnki(
    connection,
    "findNotes",
    { query: query.join(" ") },
    z.array(z.number()),
  );
  if (!ids.ok) {
    return ids;
  }
  const notes = await callAnki(connection, "notesInfo", { notes: ids.value }, Notes);
  if (!notes.ok) {
    return notes;
  }

  return ok(
    notes.value
      // The search ignores case, but "Polish" and "polish" are different words.
      .filter((note) => note.fields.Word.value === fields.Word)
      .map((note) => ({
        id: note.noteId,
        fields: Object.fromEntries(
          Object.entries(note.fields).map(([name, { value }]) => [name, value]),
        ),
        tags: note.tags,
        senses: htmlToLines(note.fields.Translation.value).map(splitTranslations),
      })),
  );
}

/** `*` and `_` are wildcards in the Anki search. */
function escapeSearch(text: string): string {
  return text.replaceAll(/[\\"*_:]/gu, "\\$&");
}
