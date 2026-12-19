import type { Result } from "#domain/shared/result.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";
import type { Recording, WordEntry } from "./word-entry.types.ts";
import type { Chosen, MissingReason } from "./word-pronunciation.types.ts";

export interface SourceAnswer {
  readonly source: string;
  readonly entry: WordEntry;
}

export interface PronunciationWish {
  /** From BCP 47, e.g. `US`. */
  readonly region: string | undefined;
  readonly style: TranscriptionStyle;
}

export interface PronunciationChoice {
  readonly transcription: Result<Chosen<string>, MissingReason>;
  readonly recording: Result<Chosen<Recording>, MissingReason>;
}
