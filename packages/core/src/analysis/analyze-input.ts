import type { LookupInput } from "../input/lookup-input.schema.ts";
import { normalizeInput } from "../input/normalize-input.ts";
import type { AnalyzeRequest } from "../ports/prompts.port.ts";
import type { Profile } from "../profile/profile.schema.ts";
import { askStructured } from "../shared/ask-structured.ts";
import type { Result } from "../shared/result.ts";
import { ok } from "../shared/result.ts";
import { Analysis } from "./analysis.schema.ts";
import type { AnalyzeDeps, AnalyzedInput, AnalyzeError } from "./analyze-input.types.ts";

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
  const answer = await askStructured(llm, Analysis, (problem) => prompt.build(request, problem));
  return answer.ok ? ok({ analysis: answer.value, input: normalized.value }) : answer;
}
