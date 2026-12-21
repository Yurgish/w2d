import type { LookupInput, Result } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";

export interface LeftWord {
  readonly word: LookupInput;
  /** When the user first tried to add it. */
  readonly since: string;
}

/** Words of lists that are not added yet. They survive Ctrl+C and errors. */
export interface LeftWords {
  list(): Promise<Result<readonly LeftWord[], CliError>>;
  save(words: readonly LookupInput[]): Promise<Result<undefined, CliError>>;
  /** The word needs nothing more. */
  finish(word: LookupInput): Promise<Result<undefined, CliError>>;
}
