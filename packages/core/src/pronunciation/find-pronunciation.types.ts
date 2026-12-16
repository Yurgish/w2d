import type { Analysis } from "../analysis/analysis.schema.ts";
import type { Sense } from "../analysis/sense.schema.ts";
import type { WordSource } from "../ports/word-source.port.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";

/** The part of an analysis that the search needs. */
export interface WordToPronounce extends Pick<Analysis, "lemma" | "entryType"> {
  readonly senses: readonly Pick<Sense, "partOfSpeech">[];
}

export interface FindPronunciationDeps {
  /** In the order of priority. */
  readonly sources: readonly WordSource[];
  readonly style: TranscriptionStyle;
}
