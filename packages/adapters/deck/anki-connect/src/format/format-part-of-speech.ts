import type { Analysis, PartOfSpeech } from "@w2d/core";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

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

export function formatPartOfSpeech({ entryType, senses }: Analysis): string {
  if (entryType !== "word") {
    return entryType.replaceAll("_", " ");
  }
  return uniqueNonEmpty(senses.map((sense) => LABELS[sense.partOfSpeech])).join(" / ");
}
