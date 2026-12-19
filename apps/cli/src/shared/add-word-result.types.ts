import type { AddedWord, Analysis, Result } from "@w2d/core";
import type { Diagnosis } from "./diagnosis.schema.ts";

export interface FailedNote {
  /** Only with the meanings of this note. */
  readonly analysis: Analysis;
  readonly error: Diagnosis;
}

export type AddedNote = Result<AddedWord, FailedNote>;

/** Fails as a whole only before the first note: a problem with one does not stop the others. */
export type AddWordResult = Result<readonly AddedNote[], Diagnosis>;
