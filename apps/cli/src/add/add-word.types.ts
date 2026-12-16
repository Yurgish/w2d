import type { AnkiDeck, AnkiError, NoteOptions } from "@w2d/anki";
import type {
  Analysis,
  FindPronunciationDeps,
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
  readonly pronunciation: FindPronunciationDeps;
  readonly terminal: Terminal;
  readonly openDeck: () => Promise<Result<AnkiDeck, AnkiError>>;
}

export interface AddedWord {
  /** As written on the card, e.g. with an article. */
  readonly word: string;
  readonly analysis: Analysis;
  /** `undefined` if nobody looked for it. */
  readonly pronunciation: WordPronunciation | undefined;
  readonly deck: string;
  /** The content went into a note that was already in the deck. */
  readonly replaced: boolean;
}

export type AddInput = (input: LookupInput) => Promise<Result<AddedWord, CliError>>;
