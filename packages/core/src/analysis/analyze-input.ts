import { z } from "zod";
import type { LookupInput } from "../input/lookup-input.schema.ts";
import { normalizeInput } from "../input/normalize-input.ts";
import type { Profile } from "../profile/profile.schema.ts";
import type { Result } from "../shared/result.ts";
import { err, ok } from "../shared/result.ts";
import { Analysis } from "./analysis.schema.ts";
import type {
  AnalyzeDeps,
  AnalyzedInput,
  AnalyzeError,
  AnalyzeRequest,
} from "./analyze-input.types.ts";

const MAX_ATTEMPTS = 2;

/**
 * Only malformed answers are retried: for other provider errors,
 * the caller knows better whether to wait, stop, or go on.
 */
export async function analyzeInput(
  input: LookupInput,
  profile: Profile,
  { llm, prompt }: AnalyzeDeps,
): Promise<Result<AnalyzedInput, AnalyzeError>> {
  const normalized = normalizeInput(input);
  if (!normalized.ok) {
    return normalized;
  }

  const { targetLang, ...lookup } = normalized.value;
  const request: AnalyzeRequest = {
    ...lookup,
    nativeLang: targetLang ?? profile.nativeLang,
    learningLangs: profile.learningLangs,
  };

  let problem: string | undefined;
  for (let attempt = 1; ; attempt++) {
    const answer = await llm.generateStructured({
      ...prompt.build(request, problem),
      schema: Analysis,
    });
    const result = answer.ok ? parseAnalysis(answer.value) : answer;
    if (result.ok) {
      return ok({ analysis: result.value, input: normalized.value });
    }

    const { code, message } = result.error;
    const retryable = code === "invalid_analysis" || code === "invalid_response";
    if (!retryable || attempt === MAX_ATTEMPTS) {
      return result;
    }
    problem = message;
  }
}

function parseAnalysis(value: unknown) {
  const parsed = Analysis.safeParse(value);
  return parsed.success
    ? ok(parsed.data)
    : err({ code: "invalid_analysis" as const, message: z.prettifyError(parsed.error) });
}
