import { log } from "@clack/prompts";
import type { AddedWord } from "@w2d/core";
import type { AddWordResult } from "#add/add-word.types.ts";
import { formatSenses } from "#add/describe-duplicate.ts";
import type { Attempt } from "#log/attempt.schema.ts";
import { describeError } from "#present/describe-error.ts";
import { formatAttempt } from "./format-attempt.ts";
import { formatPronunciation } from "./format-pronunciation.ts";
import { formatSummary } from "./format-summary.ts";
import { formatWhyHint } from "./format-why-hint.ts";

/** With `logged`, says how to learn more when the pronunciation is not as wanted. */
export function printResult(result: AddWordResult, logged: boolean): void {
  if (!result.ok) {
    printFailure(describeError(result.error));
    return;
  }
  for (const note of result.value) {
    if (note.ok) {
      printNote(note.value, logged);
    } else {
      const { analysis, error } = note.error;
      const about = formatSenses(analysis.senses.map(({ translations }) => translations));
      const message = describeError(error);
      printFailure(result.value.length > 1 ? `${about}: ${message}` : message);
    }
  }
}

function printNote(
  { word, analysis, pronunciation, deck, replaced }: AddedWord,
  logged: boolean,
): void {
  const transcription = pronunciation?.transcription;
  const problems = pronunciation ? formatPronunciation(pronunciation) : [];
  const lines = [
    `${replaced ? "Replaced in" : "Added to"} ${deck}`,
    formatSummary(word, analysis, transcription?.ok ? transcription.value.value : undefined),
    ...problems,
    ...(logged && problems.length > 0 ? [formatWhyHint(analysis.lemma)] : []),
  ];
  log.success(lines.join("\n"));
}

export function printAttempts(attempts: readonly Attempt[]): void {
  process.stdout.write(`${attempts.map(formatAttempt).join("\n\n")}\n`);
}

export function printFailure(message: string): void {
  log.error(message, { output: process.stderr });
}
