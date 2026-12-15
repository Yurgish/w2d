import type { Analysis } from "@w2d/core";

const ENGLISH_MODALS = new Set([
  "can",
  "could",
  "may",
  "might",
  "must",
  "ought",
  "shall",
  "should",
  "will",
  "would",
]);

/** Adds what a learner should remember together with the word: "das Haus", "to revere". */
export function formatWord(
  { lemma, article, entryType, senses }: Analysis,
  language: string,
): string {
  if (article) return /['’]$/u.test(article) ? `${article}${lemma}` : `${article} ${lemma}`;

  const isVerb =
    entryType === "phrasal_verb" ||
    (entryType === "word" && senses.every((sense) => sense.partOfSpeech === "verb"));
  const takesTo = language === "en" && isVerb && !ENGLISH_MODALS.has(lemma);
  return takesTo && !lemma.startsWith("to ") ? `to ${lemma}` : lemma;
}
