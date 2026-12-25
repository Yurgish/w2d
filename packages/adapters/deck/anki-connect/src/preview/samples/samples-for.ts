import { primaryLanguage } from "@w2d/core";
import { englishSamples } from "./english.ts";
import { germanSamples } from "./german.ts";
import type { Sample } from "./sample.types.ts";

const SAMPLES = new Map([
  ["en", englishSamples],
  ["de", germanSamples],
]);

export function samplesFor(language: string): readonly Sample[] {
  return SAMPLES.get(primaryLanguage(language)) ?? englishSamples;
}
