import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import { primaryLanguage } from "#domain/shared/primary-language.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import { analyzeInput } from "#use-cases/analyze-input/analyze-input.ts";
import type { AnalyzedInput } from "#use-cases/analyze-input/analyze-input.types.ts";
import type { AddWordDeps, AddWordError } from "./add-word.types.ts";

/** Enough for a sentence with a typo: fix it, choose a phrase, analyze the phrase. */
const MAX_ROUNDS = 3;

type Deps = Pick<AddWordDeps, "profile" | "llm" | "prompt" | "user"> &
  Required<Pick<AddWordDeps, "progress">>;

/** Asks the AI again until the analysis is clear, with the help of the user. */
export async function resolveAnalysis(
  typed: LookupInput,
  { profile, llm, prompt, user, progress }: Deps,
): Promise<Result<AnalyzedInput, AddWordError>> {
  let input = typed;
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const text = input.text;
    const answer = await progress({ kind: "analyzing", text }, () =>
      analyzeInput(input, profile, { llm, prompt }),
    );
    if (!answer.ok) {
      return err({ code: "analyze", cause: answer.error });
    }

    const { analysis } = answer.value;
    if (analysis.status === "not_found") {
      return err({ code: "not_found", text });
    }
    if (!isKnownLanguage(analysis, profile)) {
      return err({ code: "wrong_language", detected: analysis.detectedLanguage });
    }
    if (analysis.status === "ok") {
      return answer;
    }

    const clarified = await clarify(analysis, input, user);
    if (!clarified.ok) {
      return clarified;
    }
    input = clarified.value;
  }
  return err({ code: "unclear", text: input.text });
}

async function clarify(
  { correctedSpelling, clarification }: Analysis,
  input: LookupInput,
  user: AddWordDeps["user"],
): Promise<Result<LookupInput, AddWordError>> {
  if (correctedSpelling) {
    const accepted = await user.confirmSpelling(correctedSpelling);
    return accepted.ok ? ok({ ...input, text: correctedSpelling }) : accepted;
  }

  if (!clarification || clarification.options.length === 0) {
    return err({ code: "unclear", text: input.text });
  }
  const chosen = await user.chooseOption(clarification.question, clarification.options);
  if (!chosen.ok) {
    return chosen;
  }
  return ok({ ...input, text: chosen.value, context: input.context ?? input.text });
}

function isKnownLanguage({ detectedLanguage }: Analysis, { nativeLang, learningLangs }: Profile) {
  const known = [nativeLang, ...learningLangs].map(primaryLanguage);
  return known.includes(primaryLanguage(detectedLanguage));
}
