import type { AddNoteOptions, DeckError, ExistingNote, Result } from "@w2d/core";
import type { NoteDraft } from "#note/build-note.types.ts";

export interface AnkiDeps {
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch | undefined;
}

/** A deck of Anki that takes notes with their fields already filled in. */
export interface DraftDeck {
  readonly name: string;
  /** Notes that make `note` a duplicate. */
  findSameWord(note: NoteDraft): Promise<Result<readonly ExistingNote[], DeckError>>;
  addNote(note: NoteDraft, options?: AddNoteOptions): Promise<Result<number, DeckError>>;
  /** Writes the new content into the old note, so its cards keep their review history. */
  replaceNote(existing: ExistingNote, note: NoteDraft): Promise<Result<undefined, DeckError>>;
}
