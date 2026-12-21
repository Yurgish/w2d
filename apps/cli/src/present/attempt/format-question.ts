import type { Question } from "#adapters/attempt-log/question.schema.ts";
import { formatTranslations } from "#present/format-senses.ts";

type Readings = Extract<Question, { kind: "readings" }>["offered"];

const REFUSED = { cancelled: "cancelled", unanswered: "nobody to ask" } as const;
const DUPLICATE = {
  add: "add as a separate note",
  replace: "replace the old note",
  skip: "do nothing",
} as const;

/** A question from the log and its answer. */
export function formatQuestion(question: Question): string {
  return `Asked: ${formatAsked(question)} Answer: ${formatAnswer(question)}`;
}

function formatAsked(question: Question): string {
  switch (question.kind) {
    case "spelling":
      return `Did you mean "${question.corrected}"?`;
    case "option":
      return "Which words or phrases to learn?";
    case "readings":
      return `Which pronunciations of "${question.lemma}"?`;
    case "duplicate":
      return `What to do with another "${question.word}"?`;
  }
}

function formatAnswer({ kind, answer }: Question): string {
  if (typeof answer === "object" && "refused" in answer) {
    return REFUSED[answer.refused];
  }
  switch (kind) {
    case "spelling":
      return "yes";
    case "option":
      return answer.join(", ");
    case "readings":
      return formatReadings(answer);
    case "duplicate":
      return DUPLICATE[answer];
  }
}

function formatReadings(readings: Readings): string {
  return readings
    .map(
      ({ ipa, translations }) => `${ipa ?? "no transcription"} ${formatTranslations(translations)}`,
    )
    .join(", ");
}
