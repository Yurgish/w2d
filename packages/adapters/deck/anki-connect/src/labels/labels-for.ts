import { primaryLanguage } from "@w2d/core";
import { english } from "./english.ts";
import { german } from "./german.ts";
import type { LabelChoice } from "./label-choice.schema.ts";
import type { Labels } from "./labels.types.ts";
import { ukrainian } from "./ukrainian.ts";

const LABELS = new Map<string, Labels>([
  ["en", english],
  ["de", german],
  ["uk", ukrainian],
]);

interface CardLanguages {
  readonly learning: string;
  readonly native: string;
}

export function chosenLanguage(choice: LabelChoice, languages: CardLanguages): string {
  return { ...languages, english: "en" }[choice];
}

/** The language of the labels on a card: English until somebody translates them to this one. */
export function labelLanguage(language: string): string {
  const code = primaryLanguage(language);
  return LABELS.has(code) ? code : "en";
}

export function labelsFor(language: string): Labels {
  return LABELS.get(labelLanguage(language)) ?? english;
}
