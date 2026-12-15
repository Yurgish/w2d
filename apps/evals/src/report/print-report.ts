import type { CaseResult } from "../run/run-cases.types.ts";

export function printResult({ input, problems, calls, ms }: CaseResult): void {
  const retried = calls > 1 ? ", retried" : "";
  console.log(`${problems.length === 0 ? "ok  " : "FAIL"} ${input.text} (${ms} ms${retried})`);
  for (const problem of problems) {
    console.log(`     ${problem}`);
  }
}

export function printSummary(results: readonly CaseResult[], total: number): void {
  const passed = results.filter(({ problems }) => problems.length === 0).length;
  const skipped = total - results.length;
  console.log(`\nPassed ${passed} of ${total}${skipped > 0 ? `, not run: ${skipped}` : ""}`);
}
