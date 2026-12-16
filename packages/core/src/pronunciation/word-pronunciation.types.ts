import type { AudioFile } from "../ports/word-source.port.ts";
import type { Result } from "../shared/result.ts";

/** The wanted one was not found, so another one was taken. */
export type Substitution = "other_accent" | "other_transcription";

export type MissingReason =
  | "not_found"
  /** The word has several pronunciations, and the part of speech does not tell which one fits. */
  | "ambiguous"
  | "source_failed";

export interface Chosen<T> {
  readonly value: T;
  /** The name of the source. */
  readonly source: string;
  /** As the source calls it; `null` if it does not say. */
  readonly accent: string | null;
  readonly substitutions: readonly Substitution[];
}

export interface WordPronunciation {
  readonly transcription: Result<Chosen<string>, MissingReason>;
  readonly audio: Result<Chosen<AudioFile>, MissingReason>;
}
