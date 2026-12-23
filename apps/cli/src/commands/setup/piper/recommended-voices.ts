export interface RecommendedVoice {
  readonly key: string;
  /** What tells it from the others, e.g. "female, British". */
  readonly note: string;
}

/** By the primary language. Listed first and marked; other voices of the language follow. */
export const RECOMMENDED_VOICES: Readonly<Record<string, readonly RecommendedVoice[]>> = {};
