import type { Sense } from "#domain/analysis/sense.schema.ts";
import type { DeckEntry, ExistingNote } from "#domain/deck/deck-entry.types.ts";
import type { Reading } from "#domain/pronunciation/reading.types.ts";
import type { Result } from "#domain/shared/result.ts";

/** The user did not answer: cancelled the question, said no, or there is nobody to ask. */
export interface Refusal {
  readonly code: "cancelled" | "unanswered";
  /** Details for the user. */
  readonly message: string;
}

export type DuplicateDecision =
  | { readonly kind: "add" }
  | { readonly kind: "replace"; readonly note: ExistingNote }
  | { readonly kind: "skip" };

/** Questions to the person who adds the word. */
export interface UserChoice {
  /** The AI fixed a typo: go on with `corrected`? "No" is a refusal. */
  confirmSpelling(corrected: string): Promise<Result<undefined, Refusal>>;
  /** The AI could not tell what to learn, e.g. in a sentence: each chosen phrase becomes a note. */
  chooseOptions(
    question: string,
    options: readonly string[],
  ): Promise<Result<readonly string[], Refusal>>;
  /** Asked only when the word has several pronunciations: each chosen one becomes a note. */
  chooseReadings(
    lemma: string,
    readings: readonly Reading<Sense>[],
  ): Promise<Result<readonly Reading<Sense>[], Refusal>>;
  /** The deck already has the word. `suggested` is the answer for a plain Enter. */
  decideDuplicate(
    entry: DeckEntry,
    existing: readonly ExistingNote[],
    suggested: "add" | "skip",
  ): Promise<Result<DuplicateDecision, Refusal>>;
}
