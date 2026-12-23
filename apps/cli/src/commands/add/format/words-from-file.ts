import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { findMixedLines } from "#adapters/word-list/find-mixed-lines.ts";
import { asArgument, formatMixedLines } from "#present/add-list/format-formatted.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { reviewFormatted } from "./review-formatted.ts";
import type { FormatText, ListFile, Reviewed } from "./review-formatted.types.ts";

const DIVIDE = "divide";

/** The lines of the file, or, if they look like several words each and the user agrees, what the AI makes of them. */
export async function wordsFromFile(
  { path, text, lines }: ListFile,
  { formatList, terminal }: { formatList: FormatText; terminal: Terminal },
): Promise<Result<Reviewed, CliError>> {
  const asTheyAre = ok<Reviewed>({ kind: "add", words: lines });
  const mixed = findMixedLines(text);
  if (mixed.length === 0) {
    return asTheyAre;
  }
  if (!terminal.interactive) {
    terminal.warn(`${formatMixedLines(mixed)}. To divide them: w2d format ${asArgument(path)}`);
    return asTheyAre;
  }

  terminal.warn(formatMixedLines(mixed));
  const choice = await terminal.select("Divide them into words with the AI?", [
    { value: DIVIDE, label: "Yes, and show me the words" },
    { value: "as-is", label: "No, add the lines as they are" },
  ]);
  if (!choice.ok) {
    return choice;
  }
  if (choice.value !== DIVIDE) {
    return asTheyAre;
  }
  const formatted = await formatList(text);
  if (!formatted.ok) {
    return ok({ kind: "done", output: describeFailure(describeDiagnosis(formatted.error)) });
  }
  return reviewFormatted(formatted.value, path, terminal);
}
