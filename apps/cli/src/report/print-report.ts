import { log } from "@clack/prompts";
import type { Result } from "@w2d/core";
import type { AddedWord } from "../add/add-word.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { formatPronunciation } from "./format-pronunciation.ts";
import { formatSummary } from "./format-summary.ts";

export function printResult(result: Result<AddedWord, CliError>): void {
  if (!result.ok) {
    printFailure(result.error.message);
    return;
  }
  const { word, analysis, pronunciation, deck } = result.value;
  const transcription = pronunciation?.transcription;
  const lines = [
    `Added to ${deck}`,
    formatSummary(word, analysis, transcription?.ok ? transcription.value.value : undefined),
    ...(pronunciation ? formatPronunciation(pronunciation) : []),
  ];
  log.success(lines.join("\n"));
}

export function printFailure(message: string): void {
  log.error(message, { output: process.stderr });
}
