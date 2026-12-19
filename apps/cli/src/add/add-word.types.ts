import type { AnkiDeck, NoteOptions } from "@w2d/anki";
import type {
  Analysis,
  FindReadingsDeps,
  LlmError,
  LlmProvider,
  LookupInput,
  Profile,
  Result,
  WordPronunciation,
} from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";

export interface AddWordDeps {
  readonly profile: Profile;
  readonly noteOptions: NoteOptions;
  readonly llm: LlmProvider;
  /** What went wrong and what to do, ready to show. */
  readonly explainLlmError: (error: LlmError) => Promise<string>;
  readonly pronunciation: FindReadingsDeps;
  readonly terminal: Terminal;
  readonly openDeck: () => Promise<Result<AnkiDeck, CliError>>;
}

export interface AddedWord {
  /** As written on the card, e.g. with an article. */
  readonly word: string;
  /** Only with the meanings that are on this card. */
  readonly analysis: Analysis;
  /** `undefined` if nobody looked for it. */
  readonly pronunciation: WordPronunciation | undefined;
  readonly deck: string;
  /** The content went into a note that was already in the deck. */
  readonly replaced: boolean;
}

export type AddedNote = Result<AddedWord, CliError>;

/** Fails as a whole only before the first note: a problem with one does not stop the others. */
export type AddWordResult = Result<readonly AddedNote[], CliError>;

export type AddInput = (input: LookupInput) => Promise<AddWordResult>;
