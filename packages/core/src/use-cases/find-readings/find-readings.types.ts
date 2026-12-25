import type { EntryType } from "#domain/analysis/analysis.schema.ts";
import type { SenseToPronounce } from "#domain/pronunciation/reading.types.ts";
import type { TranscriptionStyle } from "#domain/pronunciation/transcription-style.schema.ts";
import type { AudioEncoder } from "#ports/audio-encoder.port.ts";
import type { WordSource } from "#ports/word-source.port.ts";
import type { MatchDeps } from "./match-senses.types.ts";

/** The part of an analysis that the search needs. */
export interface WordToPronounce<S extends SenseToPronounce> {
  readonly lemma: string;
  readonly entryType: EntryType;
  readonly senses: readonly S[];
}

export interface FindReadingsDeps {
  /** In the order of priority. */
  readonly sources: readonly WordSource[];
  readonly style: TranscriptionStyle;
  /** Tells meanings with the same part of speech apart; without it they stay without a sound. */
  readonly matcher?: MatchDeps | undefined;
  /** Without it the files go to the deck as the sources gave them. */
  readonly encoder?: AudioEncoder | undefined;
}
