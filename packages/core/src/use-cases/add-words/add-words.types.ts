import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { UserChoice } from "#ports/user-choice.port.ts";

export interface ListProgress {
  readonly done: number;
  /** Words that are being worked on now. */
  readonly active: readonly LookupInput[];
  /** Words with a question that nobody has answered yet. */
  readonly waiting: number;
  readonly total: number;
}

/** `R` is what the client gets for one word. */
export interface AddWordsDeps<R> {
  /** How many words to work on at the same time. */
  readonly parallel: number;
  readonly user: UserChoice;
  /** Must not throw: a problem with one word does not stop the others. */
  readonly add: (word: LookupInput, user: UserChoice) => Promise<R>;
  /** True if the next words would fail too, e.g. because the deck is closed. */
  readonly shouldStop: (result: R) => boolean;
  readonly onResult?: (word: LookupInput, result: R) => void | Promise<void>;
  /** The word has a question, which comes after the other words. */
  readonly onPostponed?: (word: LookupInput) => void;
  readonly onProgress?: (progress: ListProgress) => void;
  /** Runs every question, so the client can show which word it is about. */
  readonly asking?: <T>(word: LookupInput, question: () => Promise<T>) => Promise<T>;
}
