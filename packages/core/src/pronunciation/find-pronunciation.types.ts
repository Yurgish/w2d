import type { WordSource } from "../ports/word-source.port.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";

export interface FindPronunciationDeps {
  /** In the order of priority. */
  readonly sources: readonly WordSource[];
  readonly style: TranscriptionStyle;
}
