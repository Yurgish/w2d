import type { AnalyzeError, LlmProvider } from "@w2d/core";
import { analyzeInput } from "@w2d/core";
import { analyzePrompt } from "@w2d/prompts";
import type { EvalSet } from "../cases/eval-set.schema.ts";
import { checkAnswer } from "../check/check-answer.ts";
import type { CaseResult } from "./run-cases.types.ts";

/** These would fail for every following word too. */
const FATAL = new Set<AnalyzeError["code"]>(["unauthorized", "rate_limited", "unavailable"]);

export async function runCases(
  { profile, expectAlways, cases }: EvalSet,
  llm: LlmProvider,
  pauseMs: number,
  onResult: (result: CaseResult) => void,
): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const { input, expect } of cases) {
    if (results.length > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, pauseMs);
      });
    }

    let calls = 0;
    const counted: LlmProvider = {
      generateStructured(request) {
        calls++;
        return llm.generateStructured(request);
      },
    };
    const start = performance.now();
    const answer = await analyzeInput(input, profile, {
      llm: counted,
      prompt: analyzePrompt,
    });
    const result: CaseResult = {
      input,
      problems: answer.ok
        ? checkAnswer(
            input,
            { ...expectAlways, ...expect },
            profile.nativeLang,
            answer.value.analysis,
          )
        : [`${answer.error.code}: ${"message" in answer.error ? answer.error.message : ""}`],
      calls,
      ms: Math.round(performance.now() - start),
      answer: answer.ok ? answer.value.analysis : answer.error,
    };
    results.push(result);
    onResult(result);
    if (!answer.ok && FATAL.has(answer.error.code)) {
      break;
    }
  }
  return results;
}
