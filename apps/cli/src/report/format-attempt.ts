import { styleText } from "node:util";
import { Analysis } from "@w2d/core";
import type { Attempt } from "../log/attempt.schema.ts";
import { formatSearch } from "./format-search.ts";
import { formatSection } from "./format-section.ts";

type AiCall = Attempt["ai"][number];

export function formatAttempt(attempt: Attempt): string {
  const { at, text, context, settings, ai, questions, duplicates, replaced, result } = attempt;
  const time = new Date(at).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" });
  const outcome =
    result.status === "added"
      ? `${replaced.length > 0 ? "replaced in" : "added to"} ${result.deck}`
      : "not added";
  const requests = `${ai.length} ${ai.length === 1 ? "request" : "requests"}`;

  return [
    `${styleText("bold", text)} · ${time} · ${outcome}`,
    ...(result.status === "failed" ? formatSection("Reason:", [result.message]) : []),
    ...(context ? [`  Context: ${context}`] : []),
    ...formatSection(
      `AI: ${settings.provider}, ${settings.model}, ${requests}`,
      ai.map(formatAiCall),
    ),
    ...questions.map(({ question, answer }) => `  Asked: ${question} Answer: ${answer}`),
    ...duplicates.map((senses) => `  Already in the deck: ${formatTranslations(senses)}`),
    ...formatSearch(attempt),
  ].join("\n");
}

function formatAiCall({ answer, problem, error }: AiCall): string {
  if (error) {
    return `failed: ${error.message}`;
  }
  if (problem !== undefined) {
    return `wrong answer: ${problem}`;
  }
  const parsed = Analysis.safeParse(answer);
  if (!parsed.success) {
    return "answered in a format of another version";
  }

  const { status, lemma, senses, correctedSpelling } = parsed.data;
  switch (status) {
    case "ok":
      return senses
        .map(({ partOfSpeech, translations }) => {
          return `${lemma}, ${partOfSpeech}: ${translations.join(", ")}`;
        })
        .join("\n");
    case "needs_clarification":
      return correctedSpelling ? `found a typo: ${correctedSpelling}` : "needs clarification";
    case "not_found":
      return "there is no such word";
  }
}

function formatTranslations(senses: Attempt["duplicates"][number]): string {
  return senses.map((translations) => translations.join(", ")).join("; ");
}
