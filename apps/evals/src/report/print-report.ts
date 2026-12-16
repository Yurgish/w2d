import type { HeteronymResult } from "../heteronyms/run-heteronyms.types.ts";
import type { PronunciationCase } from "../pronunciation/pronunciation-set.schema.ts";
import type { Verdict } from "../pronunciation/verdict.types.ts";
import type { CaseResult } from "../run/run-cases.types.ts";

export function printResult({ input, problems, calls, ms }: CaseResult): void {
  const retried = calls > 1 ? ", retried" : "";
  console.log(`${problems.length === 0 ? "ok  " : "FAIL"} ${input.text} (${ms} ms${retried})`);
  for (const problem of problems) {
    console.log(`     ${problem}`);
  }
}

export function printPronunciation(
  { lemma, language, partsOfSpeech, knownProblem }: PronunciationCase,
  verdict: Verdict,
  problems: readonly string[],
): void {
  console.log(`${verdict.padEnd(5)} ${lemma} (${[language, ...partsOfSpeech].join(", ")})`);
  for (const line of [...(knownProblem ? [knownProblem] : []), ...problems]) {
    console.log(`      ${line}`);
  }
}

export function printHeteronym({ lemma, calls, problems }: HeteronymResult): void {
  const asked = calls === 0 ? ", without the AI" : "";
  console.log(`${problems.length === 0 ? "ok  " : "FAIL"} ${lemma}${asked}`);
  for (const problem of problems) {
    console.log(`     ${problem}`);
  }
}

export function printSummary(results: readonly CaseResult[], total: number): void {
  const passed = results.filter(({ problems }) => problems.length === 0).length;
  const skipped = total - results.length;
  console.log(`\nPassed ${passed} of ${total}${skipped > 0 ? `, not run: ${skipped}` : ""}`);
}
