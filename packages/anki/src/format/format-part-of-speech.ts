import type { Analysis, PartOfSpeech } from "@w2d/core";
import { unique } from "./unique.ts";

const LABELS: Record<PartOfSpeech, string> = {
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
};

/** "n / v" for a word, "phrasal verb" or "idiom" for longer entries. */
export function formatPartOfSpeech({ entryType, senses }: Analysis): string {
  if (entryType !== "word") return entryType.replaceAll("_", " ");
  return unique(senses.map((sense) => LABELS[sense.partOfSpeech])).join(" / ");
}
