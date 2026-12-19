import type { AudioFile, Recording, WordEntry } from "#domain/pronunciation/word-entry.types.ts";
import type { Result } from "#domain/shared/result.ts";

export interface WordQuery {
  /** Dictionary form, without an article. */
  readonly lemma: string;
  /** BCP 47 code. */
  readonly language: string;
}

export interface WordSourceError {
  readonly code: "rate_limited" | "unavailable" | "invalid_response";
  readonly message: string;
}

/**
 * A dictionary or another place that knows how words sound.
 * It returns everything it has: core decides what to take.
 */
export interface WordSource {
  readonly name: string;
  /** Returns `null` if there is no such word. */
  findWord(query: WordQuery): Promise<Result<WordEntry | null, WordSourceError>>;
  loadRecording(recording: Recording): Promise<Result<AudioFile, WordSourceError>>;
}
