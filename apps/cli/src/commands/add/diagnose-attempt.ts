import type { AddWordError, AnalyzeError } from "@w2d/core";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { Diagnose } from "./add-word.types.ts";

/** Why not a single note was added. */
export async function diagnoseAttempt(
  error: AddWordError,
  learning: readonly string[],
  diagnose: Diagnose,
): Promise<Diagnosis> {
  switch (error.code) {
    case "analyze":
      return diagnoseAnalysis(error.cause, diagnose);
    case "deck":
      return diagnose.deckError(error.cause);
    case "wrong_language":
      return { code: "wrong_language", detected: error.detected, learning };
    case "not_found":
    case "unclear":
      return { code: error.code, text: error.text };
    case "cancelled":
    case "unanswered":
      return { code: error.code, detail: error.message };
  }
}

async function diagnoseAnalysis(error: AnalyzeError, diagnose: Diagnose): Promise<Diagnosis> {
  switch (error.code) {
    case "empty_input":
      return { code: "empty_input" };
    case "wrong_answer":
      return { code: "wrong_answer", detail: error.message };
    case "unauthorized":
    case "rate_limited":
    case "unavailable":
    case "invalid_response":
      return diagnose.llmError({ code: error.code, message: error.message });
  }
}
