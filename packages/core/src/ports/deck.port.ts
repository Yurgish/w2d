import type { DeckEntry, ExistingNote, SavedNote } from "#domain/deck/deck-entry.types.ts";
import type { Result } from "#domain/shared/result.ts";

export interface DeckError {
  readonly code: "unavailable" | "unauthorized" | "duplicate" | "note_type_mismatch" | "rejected";
  /** Details for the user. Must never contain an API key. */
  readonly message: string;
}

export interface AddNoteOptions {
  readonly allowDuplicate?: boolean;
}

/** Where the notes go, e.g. a deck in Anki. */
export interface Deck {
  readonly name: string;
  /** Fails with `duplicate` if the deck already has the word, unless it is allowed. */
  add(entry: DeckEntry, options?: AddNoteOptions): Promise<Result<SavedNote, DeckError>>;
  /** Notes that make `entry` a duplicate. */
  findSame(entry: DeckEntry): Promise<Result<readonly ExistingNote[], DeckError>>;
  /** Writes the new content into the old note, so it keeps its review history. */
  replace(existing: ExistingNote, entry: DeckEntry): Promise<Result<SavedNote, DeckError>>;
}
