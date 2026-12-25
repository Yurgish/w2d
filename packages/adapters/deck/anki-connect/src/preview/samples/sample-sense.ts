import type { SenseData, StoredSense } from "#senses/sense-data.schema.ts";

/** `target` is the learned word as it stands in the example. */
export function sampleSense(
  partOfSpeech: StoredSense["partOfSpeech"],
  translations: string[],
  [definition, definitionL1]: [string, string | null],
  examples: [text: string, translation: string, ...target: string[]][],
  more: Partial<
    Pick<StoredSense, "synonyms" | "antonyms" | "register" | "domain" | "fixedPreposition">
  > = {},
): StoredSense {
  return {
    partOfSpeech,
    fixedPreposition: null,
    translations,
    definition,
    definitionL1,
    examples: examples.map(([text, translation, ...targetParts]) => ({
      text,
      translation,
      targetParts,
    })),
    register: "neutral",
    domain: null,
    synonyms: [],
    antonyms: [],
    matchesContext: false,
    ...more,
  };
}

export const EMPTY_WORD: Omit<SenseData, "lemma" | "senses"> = {
  entryType: "word",
  article: null,
  gender: null,
  forms: [],
  literalTranslation: null,
  inputFormNote: null,
};
