import type { WordSource } from "@w2d/core";
import { findReadings, loadReading } from "@w2d/core";
import { checkPronunciation } from "./check-pronunciation.ts";
import type { PronunciationCase, PronunciationSet } from "./pronunciation-set.schema.ts";
import type { Verdict } from "./verdict.types.ts";

/** Wikimedia blocks programs that ask too often. */
const PAUSE_MS = 1000;

/** Asks the real source, without the AI. Returns how many cases have each verdict. */
export async function runPronunciation(
  { style, cases }: PronunciationSet,
  source: WordSource,
  onResult: (item: PronunciationCase, verdict: Verdict, problems: readonly string[]) => void,
  pauseMs = PAUSE_MS,
): Promise<Record<Verdict, number>> {
  const counts = { ok: 0, FAIL: 0, known: 0, FIXED: 0 };
  for (const [index, item] of cases.entries()) {
    if (index > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, pauseMs);
      });
    }
    const { lemma, language, entryType, partsOfSpeech, expect, knownProblem } = item;
    const senses = partsOfSpeech.map((partOfSpeech) => ({
      partOfSpeech,
      translations: [],
      definition: "",
      examples: [],
    }));
    const sources = [source];
    const readings = await findReadings({ lemma, entryType, senses }, language, { sources, style });
    const found = readings?.[0] && (await loadReading(readings[0], { sources }));
    const problems = checkPronunciation(expect, found);
    const verdict = judge(problems.length === 0, knownProblem !== undefined);
    counts[verdict]++;
    onResult(item, verdict, problems);
  }
  return counts;
}

function judge(isRight: boolean, isKnown: boolean): Verdict {
  if (isKnown) {
    return isRight ? "FIXED" : "known";
  }
  return isRight ? "ok" : "FAIL";
}
