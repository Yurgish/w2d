import type { PartOfSpeech } from "../analysis/sense.schema.ts";
import type { Recording, WordEntry } from "../ports/word-source.port.ts";
import type { Result } from "../shared/result.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";
import type { Chosen, MissingReason } from "./word-pronunciation.types.ts";

export interface SourceAnswer {
  readonly source: string;
  readonly entry: WordEntry;
}

export interface PronunciationWish {
  readonly partsOfSpeech: readonly PartOfSpeech[];
  /** From BCP 47, e.g. `US`. */
  readonly region: string | undefined;
  readonly style: TranscriptionStyle;
}

export interface PronunciationChoice {
  readonly transcription: Result<Chosen<string>, MissingReason>;
  readonly recording: Result<Chosen<Recording>, MissingReason>;
}
