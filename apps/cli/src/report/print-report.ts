import { log } from "@clack/prompts";
import type { Result } from "@w2d/core";
import type { AddedWord } from "../add/add-word.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { formatSummary } from "./format-summary.ts";

export function printResult(result: Result<AddedWord, CliError>): void {
  if (!result.ok) {
    printFailure(result.error.message);
    return;
  }
  const { word, analysis, deck } = result.value;
  log.success(`Added to ${deck}\n${formatSummary(word, analysis)}`);
}

export function printFailure(message: string): void {
  log.error(message, { output: process.stderr });
}
