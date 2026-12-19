import { styleText } from "node:util";
import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { formatTranslations } from "#present/format-senses.ts";
import { formatAiCall } from "./format-ai-call.ts";
import { formatDetails } from "./format-details.ts";
import { formatNotes, formatOutcome, formatReason } from "./format-outcome.ts";
import { formatQuestion } from "./format-question.ts";
import { formatSearch } from "./format-search.ts";
import { formatSection } from "./format-section.ts";
import { lastSenses } from "./last-senses.ts";

export function formatAttempt(attempt: Attempt, withDetails = false): string {
  const { at, text, context, questions, duplicates } = attempt;
  const time = new Date(at).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" });

  const lines = [
    `${styleText("bold", text)} · ${time} · ${formatOutcome(attempt)}`,
    ...formatReason(attempt),
  ];
  if (context) {
    lines.push(`  Context: ${context}`);
  }
  lines.push(...formatAiCalls(attempt));
  for (const question of questions) {
    lines.push(`  ${formatQuestion(question)}`);
  }
  for (const translations of duplicates) {
    lines.push(`  Already in the deck: ${formatTranslations(translations)}`);
  }
  lines.push(...formatSearch(attempt), ...formatNotes(attempt));
  if (withDetails) {
    lines.push(...formatDetails(attempt));
  }
  return lines.join("\n");
}

function formatAiCalls({ ai, settings }: Attempt): string[] {
  const requests = ai.length === 1 ? "1 request" : `${ai.length} requests`;
  const senses = lastSenses(ai);
  return formatSection(
    `AI: ${settings.provider}, ${settings.model}, ${requests}`,
    ai.map((call) => formatAiCall(call, senses)),
  );
}
