import type { PartOfSpeech } from "@w2d/core";

/** Headings in Wiktionary that name a part of speech. */
export const PARTS_OF_SPEECH: ReadonlyMap<string, PartOfSpeech> = new Map([
  ["Noun", "noun"],
  ["Proper noun", "noun"],
  ["Verb", "verb"],
  ["Adjective", "adjective"],
  ["Adverb", "adverb"],
  ["Pronoun", "pronoun"],
  ["Preposition", "preposition"],
  ["Conjunction", "conjunction"],
  ["Interjection", "interjection"],
  ["Numeral", "numeral"],
  ["Particle", "particle"],
  ["Phrase", "phrase"],
  ["Prepositional phrase", "phrase"],
  ["Proverb", "phrase"],
  ["Article", "other"],
  ["Determiner", "other"],
  ["Participle", "other"],
]);
