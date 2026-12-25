import { english } from "./english.ts";
import type { Labels } from "./labels.types.ts";

/** The words on the notes of the old note type; they stay as they always were. */
export const vocabV1: Labels = {
  ...english,
  partOfSpeech: {
    noun: "n",
    verb: "v",
    adjective: "adj",
    adverb: "adv",
    pronoun: "pron",
    preposition: "prep",
    conjunction: "conj",
    interjection: "interj",
    numeral: "num",
    particle: "particle",
    phrase: "phrase",
    other: "",
  },
  forms: {},
  literally: "lit.",
};
