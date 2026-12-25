import type { DeckError, ExistingNote, Result } from "@w2d/core";
import { ok, splitTranslations } from "@w2d/core";
import { z } from "zod";
import { callAnki } from "#connection/call-anki.ts";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import { htmlToLines } from "#format/html-to-lines.ts";
import type { NoteDraft } from "#note/build-note.types.ts";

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
  noteTypes: readonly string[],
  { word, fields }: NoteDraft,
): Promise<Result<readonly ExistingNote[], DeckError>> {
  const query = [
    `deck:"${escapeSearch(deck)}"`,
    // The search includes nested decks, but the duplicate check does not.
    `-deck:"${escapeSearch(`${deck}::`)}*"`,
    `(${noteTypes.map((name) => `note:"${escapeSearch(name)}"`).join(" OR ")})`,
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
        word,
        transcriptions: note.fields.Reading?.value.match(IPA) ?? [],
        fields: Object.fromEntries(
          Object.entries(note.fields).map(([name, { value }]) => [name, value]),
        ),
        tags: note.tags,
        senses: htmlToLines(note.fields.Translation.value).map(splitTranslations),
      })),
  );
}

const IPA = /\/[^/]+\/|\[[^\]]+\]/gu;

/** `*` and `_` are wildcards in the Anki search. */
function escapeSearch(text: string): string {
  return text.replaceAll(/[\\"*_:]/gu, "\\$&");
}
