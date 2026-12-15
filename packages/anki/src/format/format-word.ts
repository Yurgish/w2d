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

export function formatWord(analysis: Analysis, language: string): string {
  const word = formatLemma(analysis, language);
  const preposition = singlePreposition(analysis);
  return preposition && !word.endsWith(` ${preposition}`) ? `${word} ${preposition}` : word;
}

/** With several senses it would be unclear which of them takes the preposition. */
function singlePreposition({ senses }: Analysis): string | null | undefined {
  return senses.length === 1 ? senses[0]?.fixedPreposition : null;
}

function formatLemma({ lemma, article, entryType, senses }: Analysis, language: string): string {
  if (article) {
    return /['’]$/u.test(article) ? `${article}${lemma}` : `${article} ${lemma}`;
  }

  const isVerb =
    entryType === "phrasal_verb" ||
    (entryType === "word" && senses.every((sense) => sense.partOfSpeech === "verb"));
  const takesTo = language === "en" && isVerb && !ENGLISH_MODALS.has(lemma);
  return takesTo && !lemma.startsWith("to ") ? `to ${lemma}` : lemma;
}
