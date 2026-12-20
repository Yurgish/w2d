import { styleText } from "node:util";
import type { LookupInput } from "@w2d/core";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { formatSenses } from "#present/format-senses.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { WordOutcome } from "#shared/list-report.types.ts";

export function formatPostponed({ text }: LookupInput): string {
  return `${text}  ${styleText("dim", "a question, it comes after the other words")}`;
}

/** One line about a finished word. */
export function formatOutcome(text: string, outcome: WordOutcome): string {
  switch (outcome.kind) {
    case "added":
      return outcome.notes
        .map(({ word, analysis }) => `${word}  ${styleText("dim", formatSenses(analysis.senses))}`)
        .join("\n");
    case "known":
      return `${text}  ${styleText("dim", "already in the deck")}`;
    case "rejected":
      return `${text}  ${formatReason(outcome.error)}`;
    case "left":
      return outcome.error ? `${text}  ${formatReason(outcome.error)}` : text;
  }
}

/** Short enough for a line of a list; the full text is in `describeDiagnosis`. */
export function formatReason(error: Diagnosis): string {
  switch (error.code) {
    case "cancelled":
    case "unanswered":
      return "No answer to the question";
    case "not_found":
      return "Not found";
    case "wrong_language":
      return "In another language";
    case "unclear":
    case "empty_input":
      return "Not clear what to learn";
    default: {
      const [firstLine = ""] = describeDiagnosis(error).split("\n");
      return firstLine;
    }
  }
}
