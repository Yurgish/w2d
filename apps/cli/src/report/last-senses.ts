import type { Sense } from "@w2d/core";
import { Analysis } from "@w2d/core";
import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";

/** Those of the last analysis: the search for a pronunciation uses them. */
export function lastSenses(ai: Attempt["ai"]): readonly Sense[] {
  const last = ai.findLast(({ purpose }) => purpose === "analysis");
  const parsed = Analysis.safeParse(last?.answer);
  return parsed.success ? parsed.data.senses : [];
}
