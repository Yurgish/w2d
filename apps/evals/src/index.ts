import { basename } from "node:path";
import { ANALYZE_PROMPT_VERSION, MATCH_PROMPT_VERSION } from "@w2d/prompts";
import { createWikimediaSource } from "@w2d/source-wikimedia";
import { EvalSet } from "./cases/eval-set.schema.ts";
import { loadEvalSet } from "./cases/load-eval-set.ts";
import { HeteronymSet } from "./heteronyms/heteronym-set.schema.ts";
import { runHeteronyms } from "./heteronyms/run-heteronyms.ts";
import { readOptions } from "./options/read-options.ts";
import type { Options } from "./options/read-options.types.ts";
import { PronunciationSet } from "./pronunciation/pronunciation-set.schema.ts";
import { runPronunciation } from "./pronunciation/run-pronunciation.ts";
import { chooseProvider } from "./provider/choose-provider.ts";
import {
  printHeteronym,
  printPronunciation,
  printResult,
  printSummary,
} from "./report/print-report.ts";
import { saveResults } from "./report/save-results.ts";
import { runCases } from "./run/run-cases.ts";

/** Wikimedia blocks programs that do not say how to contact their authors. */
const USER_AGENT = "words2deck evals (https://github.com/Yurgish/w2d)";

async function main(): Promise<void> {
  const options = readOptions();
  const suites = {
    answers: evalAnswers,
    pronunciation: evalPronunciation,
    heteronyms: evalHeteronyms,
  };
  await suites[options.suite](options);
}

async function evalHeteronyms(options: Options): Promise<void> {
  const set = await loadEvalSet(options.cases, HeteronymSet);
  const cases = set.cases.filter(({ lemma }) => lemma.includes(options.only));
  const { llm, model, pauseMs } = chooseProvider(options.provider, options.model);
  console.log(`${model}, ${MATCH_PROMPT_VERSION}: ${cases.length} cases\n`);

  const source = createWikimediaSource({ userAgent: USER_AGENT });
  const results = await runHeteronyms({ ...set, cases }, source, llm, pauseMs, printHeteronym);
  const passed = results.filter(({ problems }) => problems.length === 0).length;
  console.log(`\nPassed ${passed} of ${cases.length}`);
}

async function evalPronunciation(options: Options): Promise<void> {
  const set = await loadEvalSet(options.cases, PronunciationSet);
  const cases = set.cases.filter(({ lemma }) => lemma.includes(options.only));
  const source = createWikimediaSource({ userAgent: USER_AGENT });
  const counts = await runPronunciation({ ...set, cases }, source, printPronunciation);
  console.log(
    `\nPassed ${counts.ok} of ${cases.length}, failed ${counts.FAIL}, known problems ${counts.known}, fixed ${counts.FIXED}`,
  );
}

async function evalAnswers(options: Options): Promise<void> {
  const set = await loadEvalSet(options.cases, EvalSet);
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
