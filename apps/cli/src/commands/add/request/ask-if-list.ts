import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { looksLikeList } from "#adapters/word-list/looks-like-list.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const LIST = "list";
const ONE_TEXT = "text";

/** Several lines are words to learn, or one text that did not fit in a line. */
export async function askIfList(
  lines: readonly string[],
  terminal: Pick<Terminal, "select">,
): Promise<Result<boolean, CliError>> {
  const choice = await terminal.select(
    "What is it?",
    [
      { value: LIST, label: `A list: ${lines.length} words or phrases, one on each line` },
      { value: ONE_TEXT, label: "One text that takes several lines" },
    ],
    looksLikeList(lines) ? LIST : ONE_TEXT,
  );
  return choice.ok ? ok(choice.value === LIST) : choice;
}
