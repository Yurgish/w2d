import type { Analysis, EntryType, PartOfSpeech, Register } from "@w2d/core";

/** Names of forms as the AI usually writes them, in lower case. */
export type KnownForm =
  | "plural"
  | "genitive"
  | "past"
  | "participle"
  | "past participle"
  | "comparative"
  | "superlative"
  | "feminine";

/** Words that the program itself writes on a card, in one language. */
export interface Labels {
  readonly partOfSpeech: Readonly<Record<PartOfSpeech, string>>;
  readonly entryType: Readonly<Record<Exclude<EntryType, "word">, string>>;
  readonly gender: Readonly<Record<NonNullable<Analysis["gender"]>, string>>;
  readonly register: Readonly<Record<Exclude<Register, "neutral">, string>>;
  readonly forms: Readonly<Record<KnownForm, string>>;
  /** Before a word-for-word translation of an idiom. */
  readonly literally: string;
}
