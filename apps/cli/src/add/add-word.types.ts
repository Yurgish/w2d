import type {
  AddedWord,
  Analysis,
  AddWordDeps as CoreDeps,
  DeckError,
  LlmError,
  LookupInput,
  Result,
} from "@w2d/core";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { Terminal } from "#terminal/terminal.types.ts";

export interface AddWordDeps extends Omit<CoreDeps, "user" | "progress"> {
  readonly terminal: Terminal;
  /** Both find out why it failed, e.g. whether Anki is closed or not installed. */
  readonly diagnoseLlmError: (error: LlmError) => Promise<Diagnosis>;
  readonly diagnoseDeckError: (error: DeckError) => Diagnosis;
}

export interface FailedNote {
  /** Only with the meanings of this note. */
  readonly analysis: Analysis;
  readonly error: Diagnosis;
}

export type AddedNote = Result<AddedWord, FailedNote>;

/** Fails as a whole only before the first note: a problem with one does not stop the others. */
export type AddWordResult = Result<readonly AddedNote[], Diagnosis>;

export type AddInput = (input: LookupInput) => Promise<AddWordResult>;
