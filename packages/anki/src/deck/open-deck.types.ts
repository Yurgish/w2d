import type { Result } from "@w2d/core";
import type { AnkiError } from "../connection/call-anki.types.ts";
import type { NoteDraft } from "../note/build-note.types.ts";

export interface AnkiDeps {
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch | undefined;
}

export interface AddNoteOptions {
  readonly allowDuplicate?: boolean;
}

export interface ExistingNote {
  readonly id: number;
  /** As in Anki, with HTML: enough to restore the note after it is replaced. */
  readonly fields: Readonly<Record<string, string>>;
  readonly tags: readonly string[];
  /** Translations of each sense, plain text. */
  readonly senses: readonly (readonly string[])[];
}

export interface AnkiDeck {
  readonly name: string;
  /** Notes that make `note` a duplicate. */
  findSameWord(note: NoteDraft): Promise<Result<readonly ExistingNote[], AnkiError>>;
  addNote(note: NoteDraft, options?: AddNoteOptions): Promise<Result<number, AnkiError>>;
  /** Writes the new content into the old note, so its cards keep their review history. */
  replaceNote(existing: ExistingNote, note: NoteDraft): Promise<Result<unknown, AnkiError>>;
}
