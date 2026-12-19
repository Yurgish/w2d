import type { EntryType } from "#domain/analysis/analysis.schema.ts";
import type { TranscriptionStyle } from "#domain/pronunciation/transcription-style.schema.ts";
import type { Recording } from "#domain/pronunciation/word-entry.types.ts";
import type { Chosen, MissingReason } from "#domain/pronunciation/word-pronunciation.types.ts";
import type { Result } from "#domain/shared/result.ts";
import type { WordSource } from "#ports/word-source.port.ts";
import type { MatchDeps, SenseToPronounce } from "./match-senses.types.ts";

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
}

/** Meanings of a word that sound the same. */
export interface Reading<S extends SenseToPronounce> {
  readonly senses: readonly S[];
  readonly transcription: Result<Chosen<string>, MissingReason>;
  readonly recording: Result<Chosen<Recording>, MissingReason>;
  /** All transcriptions of this reading, in every accent and style. */
  readonly ownIpas: readonly string[];
  /** Those of the same spelling with another sound. */
  readonly otherIpas: readonly string[];
}
