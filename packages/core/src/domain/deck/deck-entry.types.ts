import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { ImageFile } from "#domain/image/image-file.types.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { WordPronunciation } from "#domain/pronunciation/word-pronunciation.types.ts";

/** What goes on one note; the deck decides how it looks. */
export interface DeckEntry {
  /** Only with the meanings that are on this note. */
  readonly analysis: Analysis;
  /** The normalized input that the analysis describes. */
  readonly input: LookupInput;
  /** `undefined` if nobody looked for it. */
  readonly pronunciation: WordPronunciation | undefined;
  /** Where the user met the word, e.g. a screenshot. */
  readonly image?: ImageFile | undefined;
}

/** A note of the deck with the same word. */
export interface ExistingNote {
  readonly id: number;
  /** As written on the note, plain text. */
  readonly word: string;
  /** Translations of each sense, plain text. */
  readonly senses: readonly (readonly string[])[];
  /** As written on the note, with their brackets: `/…/` or `[…]`. */
  readonly transcriptions: readonly string[];
  readonly tags: readonly string[];
  /** As the deck stores them: enough to restore the note after it is replaced. */
  readonly fields: Readonly<Record<string, string>>;
}

export interface SavedNote {
  readonly id: number;
  /** As written on the note, e.g. with an article. */
  readonly word: string;
}
