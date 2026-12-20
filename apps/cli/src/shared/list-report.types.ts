import type { AddedWord } from "@w2d/core";
import type { CliError } from "./cli-error.types.ts";
import type { Diagnosis } from "./diagnosis.schema.ts";

/** What happened to one word of a list. */
export type WordOutcome =
  /** A word with several pronunciations can give several notes. */
  | { readonly kind: "added"; readonly notes: readonly AddedWord[] }
  | { readonly kind: "known" }
  /** Another try would end the same way. */
  | { readonly kind: "rejected"; readonly error: Diagnosis }
  /**
   * Saved for `--left`; without `error` it was not started.
   * With `stopsList`, the next words would fail for the same reason.
   */
  | { readonly kind: "left"; readonly error?: Diagnosis; readonly stopsList?: boolean };

export interface ListedWord {
  readonly text: string;
  readonly outcome: WordOutcome;
}

/** How a list of words was added. */
export interface ListReport {
  readonly words: readonly ListedWord[];
  /** Why the rest of the list was not started. */
  readonly stopped: Diagnosis | undefined;
  /** Words of other lists that are still not added. */
  readonly earlier: { readonly count: number; readonly since: string } | undefined;
  /** The file of the words that are left does not work. */
  readonly fileError: CliError | undefined;
}
