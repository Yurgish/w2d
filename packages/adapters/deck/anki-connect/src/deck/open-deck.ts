import type { Deck, DeckEntry, DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { AnkiConnectOptions } from "#connection/anki-connect-options.schema.ts";
import { buildNote } from "#note/build-note.ts";
import type { NoteDraft, NoteFormat, NoteSettings } from "#note/build-note.types.ts";
import { noteFormat } from "#note/note-format.ts";
import type { NoteType } from "#note-type/note-type.types.ts";
import { connectDeck } from "./connect-deck.ts";
import type { AnkiDeps } from "./connect-deck.types.ts";

/** How an entry becomes a note of this deck. */
export interface DeckSettings extends NoteSettings {
  readonly noteType: NoteType;
}

/** Call it before asking the AI: no tokens are spent when Anki is closed. */
export async function openDeck(
  options: AnkiConnectOptions,
  { noteType, ...settings }: DeckSettings,
  deps: AnkiDeps = {},
): Promise<Result<Deck, DeckError>> {
  const connected = await connectDeck(options, noteType, deps);
  if (!connected.ok) {
    return connected;
  }
  const deck = connected.value;

  const build = (
    entry: DeckEntry,
    format: NoteFormat = noteFormat(noteType.fields),
  ): Result<NoteDraft, DeckError> => {
    const note = buildNote(entry, format, settings);
    return note.ok ? note : err({ code: "rejected", message: `No note for "${entry.input.text}"` });
  };

  return ok({
    name: deck.name,
    async add(entry, addOptions) {
      const note = build(entry);
      if (!note.ok) {
        return note;
      }
      const added = await deck.addNote(note.value, addOptions);
      return added.ok ? ok({ id: added.value, word: note.value.word }) : added;
    },
    async findSame(entry) {
      const note = build(entry);
      return note.ok ? deck.findSameWord(note.value) : note;
    },
    async replace(existing, entry) {
      const note = build(entry, noteFormat(Object.keys(existing.fields)));
      if (!note.ok) {
        return note;
      }
      const replaced = await deck.replaceNote(existing, note.value);
      return replaced.ok ? ok({ id: existing.id, word: note.value.word }) : replaced;
    },
  });
}
