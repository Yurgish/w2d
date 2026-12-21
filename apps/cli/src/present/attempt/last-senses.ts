import type { Sense } from "@w2d/core";
import { Analysis } from "@w2d/core";
import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";

/**
 * Those of the last analysis, or of the last one with this `lemma`: the search for a pronunciation
 * uses them. An attempt with a sentence has an analysis for each chosen phrase.
 */
export function lastSenses(ai: Attempt["ai"], lemma?: string): readonly Sense[] {
  const analyses = ai
    .filter(({ purpose }) => purpose === "analysis")
    .map(({ answer }) => Analysis.safeParse(answer).data);
  const last =
    lemma === undefined
      ? analyses.at(-1)
      : analyses.findLast((analysis) => analysis?.lemma === lemma);
  return last?.senses ?? [];
}
