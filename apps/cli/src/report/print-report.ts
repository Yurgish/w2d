import { log } from "@clack/prompts";
import type { Result } from "@w2d/core";
import type { AddedWord } from "../add/add-word.types.ts";
import type { Attempt } from "../log/attempt.schema.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { formatAttempt } from "./format-attempt.ts";
import { formatPronunciation } from "./format-pronunciation.ts";
import { formatSummary } from "./format-summary.ts";
import { formatWhyHint } from "./format-why-hint.ts";

/** With `logged`, says how to learn more when the pronunciation is not as wanted. */
export function printResult(result: Result<AddedWord, CliError>, logged: boolean): void {
  if (!result.ok) {
    printFailure(result.error.message);
    return;
  }
  const { word, analysis, pronunciation, deck, replaced } = result.value;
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
