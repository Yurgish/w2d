import type { PartOfSpeech } from "../analysis/sense.schema.ts";
import type { Result } from "../shared/result.ts";

export interface WordQuery {
  /** Dictionary form, without an article. */
  readonly lemma: string;
  /** BCP 47 code. */
  readonly language: string;
}

export interface Accent {
  /** As the source calls it, e.g. "Southern England". */
  readonly label: string;
  /** Regions from BCP 47, e.g. `GB`. Empty if the label is not a known region. */
  readonly regions: readonly string[];
}

export interface Transcription {
  /** With its brackets: `/…/` is simple, `[…]` is detailed. */
  readonly ipa: string;
  /** `null` if the source does not name it. */
  readonly accent: Accent | null;
}

export interface Recording {
  /** Only the source that returned it knows what it means. */
  readonly id: string;
  /** `null` if the source does not name it. */
  readonly accent: Accent | null;
}

/** One way to say the word, in different accents: "record" has two, for the noun and the verb. */
export interface Pronunciation {
  /** Empty if the source does not tell. */
  readonly partsOfSpeech: readonly PartOfSpeech[];
  readonly transcriptions: readonly Transcription[];
  readonly recordings: readonly Recording[];
}

export interface WordEntry {
  readonly pronunciations: readonly Pronunciation[];
  /** False if a part of the source did not answer, so something may be missing. */
  readonly isComplete: boolean;
}

export interface AudioFile {
  readonly data: Uint8Array;
  /** Without a dot, e.g. `mp3`. */
  readonly extension: string;
  readonly author: string | null;
  readonly license: string | null;
  /** The page that describes the file. */
  readonly pageUrl: string | null;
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
