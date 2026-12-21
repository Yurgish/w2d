import type { AddedWord, Analysis } from "@w2d/core";

/** For tests: a note that was added, with one meaning. */
export function stubAddedWord(word: string, translation = "переклад"): AddedWord {
  const analysis: Analysis = {
    status: "ok",
    input: word,
    detectedLanguage: "en",
    confidence: 1,
    correctedSpelling: null,
    entryType: "word",
    lemma: word,
    inputFormNote: null,
    reading: null,
    gender: null,
    article: null,
    forms: [],
    literalTranslation: null,
    senses: [
      {
        partOfSpeech: "noun",
        fixedPreposition: null,
        translations: [translation],
        definition: "A meaning.",
        definitionL1: null,
        examples: [],
        register: "neutral",
        domain: null,
        synonyms: [],
        antonyms: [],
        matchesContext: false,
      },
    ],
    clarification: null,
  };
  return { word, analysis, pronunciation: undefined, deck: "English", replaced: false };
}
