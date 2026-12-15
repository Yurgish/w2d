import type { Result } from "@w2d/core";
import type { AnkiError } from "../connection/call-anki.types.ts";
import type { NoteDraft } from "../note/build-note.types.ts";

export interface AnkiDeps {
  /** Only when the user has set a key in the AnkiConnect settings. */
  readonly apiKey?: string | undefined;
  /** Replaces the global `fetch`, e.g. in tests. */
  readonly fetch?: typeof globalThis.fetch | undefined;
}

export interface AddNoteOptions {
  /** Adds the note even if the deck has the same word, e.g. with another meaning. */
  readonly allowDuplicate?: boolean;
}

/** A deck that is ready to take notes. */
export interface AnkiDeck {
  /** Returns the id of the new note. */
  addNote(note: NoteDraft, options?: AddNoteOptions): Promise<Result<number, AnkiError>>;
}
