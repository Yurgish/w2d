import { primaryLanguage } from "@w2d/core";
import { english } from "./english.ts";
import { german } from "./german.ts";
import type { Labels } from "./labels.types.ts";
import { ukrainian } from "./ukrainian.ts";

const LABELS = new Map<string, Labels>([
  ["en", english],
  ["de", german],
  ["uk", ukrainian],
]);

/** A language that nobody translated yet gets English. */
export function labelsFor(language: string): Labels {
  return LABELS.get(primaryLanguage(language)) ?? english;
}
