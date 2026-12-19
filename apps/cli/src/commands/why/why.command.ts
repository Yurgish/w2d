import { Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatAttempt } from "#present/attempt/format-attempt.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { findAttempts } from "./find-attempts.ts";

interface Flags {
  readonly details?: boolean;
}

export function whyCommand({ logPath, show }: Pick<CommandDeps, "logPath" | "show">): Command {
  return new Command("why")
    .description("Explain how a word was added, or why it was not")
    .argument("[text...]", "word or phrase; without it, the last attempt")
    .option("--details", "also show the original errors and the full answers of the AI")
    .action(async (words: string[], { details }: Flags) => {
      const found = await findAttempts(logPath, words.length > 0 ? words.join(" ") : undefined);
      if (!found.ok) {
        show(describeFailure(describeCliError(found.error)));
        return;
      }
      const text = found.value.map((attempt) => formatAttempt(attempt, details)).join("\n\n");
      show({ messages: [{ kind: "plain", text }], failed: false });
    });
}
