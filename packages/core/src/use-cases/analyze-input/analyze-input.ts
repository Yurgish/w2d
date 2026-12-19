import { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import { normalizeInput } from "#domain/input/normalize-input.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { ok } from "#domain/shared/result.ts";
import type { AnalyzeRequest } from "#ports/prompts.port.ts";
import { askStructured } from "#use-cases/shared/ask-structured.ts";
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
