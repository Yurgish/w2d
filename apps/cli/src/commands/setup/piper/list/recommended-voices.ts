export interface RecommendedVoice {
  readonly key: string;
  /** What tells it from the others, e.g. "female, British". */
  readonly note: string;
  /** For a voice made from many people: one is taken at once, of several the user chooses. */
  readonly speakers?: readonly RecommendedSpeaker[];
}

export interface RecommendedSpeaker {
  /** From 0, as the Piper site counts them. */
  readonly number: number;
  readonly note?: string;
}

/** By the primary language. Listed first and marked; other voices of the language follow. */
export const RECOMMENDED_VOICES: Readonly<Record<string, readonly RecommendedVoice[]>> = {
  en: [
    { key: "en_GB-northern_english_male-medium", note: "male, northern English" },
    {
      key: "en_GB-southern_english_female-medium",
      speakers: [{ number: 8 }],
      note: "female, southern English",
    },
    { key: "en_US-bryce-medium", note: "male, slower pace" },
    { key: "en_US-libritts_r-medium", speakers: [{ number: 0 }], note: "female, fast pace" },
  ],
  de: [
    {
      key: "de_DE-thorsten_emotional-medium",
      speakers: [{ number: 1 }],
      note: "male, angry (i want to be yelled at)",
    },
    { key: "de_DE-thorsten-high", note: "male (i don't want to be yelled at)" },
    { key: "de_DE-kerstin-medium", note: "female" },
    { key: "de_DE-mls-medium", speakers: [{ number: 4 }], note: "female" },
  ],
};
