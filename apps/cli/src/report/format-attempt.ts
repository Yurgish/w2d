import { styleText } from "node:util";
import { formatSenses } from "../add/describe-duplicate.ts";
import type { Attempt } from "../log/attempt.schema.ts";
import { formatAiCall } from "./format-ai-call.ts";
import { formatNotes, formatOutcome, formatReason } from "./format-outcome.ts";
import { formatSearch } from "./format-search.ts";
import { formatSection } from "./format-section.ts";
import { lastSenses } from "./last-senses.ts";

export function formatAttempt(attempt: Attempt): string {
  const { at, text, context, settings, ai, questions, duplicates } = attempt;
  const time = new Date(at).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" });
  const requests = `${ai.length} ${ai.length === 1 ? "request" : "requests"}`;

  return [
    `${styleText("bold", text)} · ${time} · ${formatOutcome(attempt)}`,
    ...formatReason(attempt),
    ...(context ? [`  Context: ${context}`] : []),
    ...formatSection(
      `AI: ${settings.provider}, ${settings.model}, ${requests}`,
      ai.map((call) => formatAiCall(call, lastSenses(ai))),
    ),
    ...questions.map(({ question, answer }) => `  Asked: ${question} Answer: ${answer}`),
    ...duplicates.map((senses) => `  Already in the deck: ${formatSenses(senses)}`),
    ...formatSearch(attempt),
    ...formatNotes(attempt),
  ].join("\n");
}
