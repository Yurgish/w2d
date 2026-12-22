import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const YES = "yes";

export async function askAddReverse(
  terminal: Terminal,
  current: boolean,
): Promise<Result<boolean, CliError>> {
  const answer = await terminal.select(
    "Also add a reversed card, from the translation to the word?",
    [
      { value: YES, label: "Yes" },
      { value: "no", label: "No" },
    ],
    current ? YES : "no",
  );
  return answer.ok ? ok(answer.value === YES) : answer;
}
