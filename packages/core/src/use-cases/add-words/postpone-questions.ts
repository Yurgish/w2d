import type { Result } from "#domain/shared/result.ts";
import { ok } from "#domain/shared/result.ts";
import type { Refusal, UserChoice } from "#ports/user-choice.port.ts";

export type Postpone = <T>(
  question: () => Promise<Result<T, Refusal>>,
) => Promise<Result<T, Refusal>>;

/** The same user, but `postpone` decides when to ask. A repeated word is skipped without a question. */
export function postponeQuestions(user: UserChoice, postpone: Postpone): UserChoice {
  return {
    confirmSpelling: (corrected) => postpone(() => user.confirmSpelling(corrected)),
    chooseOptions: (question, options) => postpone(() => user.chooseOptions(question, options)),
    chooseReadings: (lemma, readings) => postpone(() => user.chooseReadings(lemma, readings)),
    decideDuplicate: async (entry, existing, suggested) =>
      suggested === "skip"
        ? ok({ kind: "skip" })
        : postpone(() => user.decideDuplicate(entry, existing, suggested)),
  };
}
