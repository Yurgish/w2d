import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { ImageFile } from "#domain/image/image-file.types.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { WordPronunciation } from "#domain/pronunciation/word-pronunciation.types.ts";
import type { Result } from "#domain/shared/result.ts";
import type { Deck, DeckError } from "#ports/deck.port.ts";
import type { LlmProvider } from "#ports/llm-provider.port.ts";
import type { AnalyzePrompt } from "#ports/prompts.port.ts";
import type { Refusal, UserChoice } from "#ports/user-choice.port.ts";
import type { AnalyzeError } from "#use-cases/analyze-input/analyze-input.types.ts";
import type { FindReadingsDeps } from "#use-cases/find-readings/find-readings.types.ts";

/** What takes time, so a client can show that it is busy. */
export type Step =
  | { readonly kind: "analyzing"; readonly text: string }
  | { readonly kind: "looking_up"; readonly lemma: string };

export interface AddWordDeps {
  readonly profile: Profile;
  readonly llm: LlmProvider;
  readonly prompt: AnalyzePrompt;
  readonly pronunciation: FindReadingsDeps;
  readonly user: UserChoice;
  readonly openDeck: () => Promise<Result<Deck, DeckError>>;
  /** Goes on every note of the word or sentence. */
  readonly image?: ImageFile | undefined;
  /** Runs `task`; by default without showing anything. */
  readonly progress?: <T>(step: Step, task: () => Promise<T>) => Promise<T>;
}

export interface AddedWord {
  /** As written on the note, e.g. with an article. */
  readonly word: string;
  /** Only with the meanings that are on this note. */
  readonly analysis: Analysis;
  /** `undefined` if nobody looked for it. */
  readonly pronunciation: WordPronunciation | undefined;
  readonly deck: string;
  /** The content went into a note that was already in the deck. */
  readonly replaced: boolean;
}

export type NoteError = DeckError | Refusal | { readonly code: "skipped" };

export interface FailedNote {
  /** Only with the meanings of this note. */
  readonly analysis: Analysis;
  readonly error: NoteError;
}

/** One for each note: a problem with one does not stop the others. */
export type AddedNote = Result<AddedWord, FailedNote>;

/** AI and deck errors share codes, so they come wrapped with where they come from. */
export type AddWordError =
  | { readonly code: "analyze"; readonly cause: AnalyzeError }
  | { readonly code: "deck"; readonly cause: DeckError }
  | Refusal
  | { readonly code: "not_found"; readonly text: string }
  | { readonly code: "wrong_language"; readonly detected: string }
  | { readonly code: "unclear"; readonly text: string };
