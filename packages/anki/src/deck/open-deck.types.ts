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

export interface AnkiDeck {
  addNote(note: NoteDraft, options?: AddNoteOptions): Promise<Result<number, AnkiError>>;
}
