import { basename } from "node:path";
import { ANALYZE_PROMPT_VERSION } from "@w2d/prompts";
import { loadEvalSet } from "./cases/load-eval-set.ts";
import { readOptions } from "./options/read-options.ts";
import { chooseProvider } from "./provider/choose-provider.ts";
import { printResult, printSummary } from "./report/print-report.ts";
import { saveResults } from "./report/save-results.ts";
import { runCases } from "./run/run-cases.ts";

async function main(): Promise<void> {
  const options = readOptions();
  const set = await loadEvalSet(options.cases);
  const cases = set.cases.filter(({ input }) => input.text.includes(options.only));
  const { llm, model, pauseMs } = chooseProvider(options.provider, options.model);

  const info = {
    model,
    prompt: ANALYZE_PROMPT_VERSION,
    cases: basename(options.cases),
  };
  console.log(`${model}, ${info.prompt}, ${info.cases}: ${cases.length} cases\n`);

  const results = await runCases({ ...set, cases }, llm, pauseMs, printResult);
  printSummary(results, cases.length);
  console.log(`Answers: ${await saveResults(info, results)}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
