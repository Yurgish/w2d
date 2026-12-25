import type { DeckError, ExistingNote, Result } from "@w2d/core";
import { ok, splitTranslations } from "@w2d/core";
import type { AnkiConnection } from "#connection/call-anki.types.ts";
import { htmlToLines } from "#format/html-to-lines.ts";
import type { NoteDraft } from "#note/build-note.types.ts";
import { deckQuery, escapeSearch } from "./search/deck-query.ts";
import { findNotes } from "./search/find-notes.ts";

export async function findSameWord(
  connection: AnkiConnection,
  deck: string,
  noteTypes: readonly string[],
  { word, fields }: NoteDraft,
): Promise<Result<readonly ExistingNote[], DeckError>> {
  const query = `${deckQuery(deck, noteTypes)} Word:"${escapeSearch(fields.Word)}"`;
  const notes = await findNotes(connection, query);
  if (!notes.ok) {
    return notes;
  }

  return ok(
    notes.value
      // The search ignores case, but "Polish" and "polish" are different words.
      .filter((note) => note.fields.Word === fields.Word)
      .map((note) => ({
        id: note.id,
        word,
        fields: note.fields,
        tags: note.tags,
        transcriptions: note.fields.Reading?.match(IPA) ?? [],
        senses: htmlToLines(note.fields.Translation ?? "").map(splitTranslations),
      })),
  );
}

const IPA = /\/[^/]+\/|\[[^\]]+\]/gu;
