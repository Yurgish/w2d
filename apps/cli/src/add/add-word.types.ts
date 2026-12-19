import type {
  AddedWord,
  Deck,
  DeckError,
  FindReadingsDeps,
  LlmProvider,
  LookupInput,
  Profile,
  Result,
} from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Terminal } from "#terminal/terminal.types.ts";

export interface AddWordDeps {
  readonly profile: Profile;
  readonly llm: LlmProvider;
  readonly pronunciation: FindReadingsDeps;
  readonly terminal: Terminal;
  readonly openDeck: () => Promise<Result<Deck, DeckError>>;
}

export type AddedNote = Result<AddedWord, CliError>;

/** Fails as a whole only before the first note: a problem with one does not stop the others. */
export type AddWordResult = Result<readonly AddedNote[], CliError>;

export type AddInput = (input: LookupInput) => Promise<AddWordResult>;
