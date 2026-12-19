import { Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { describeFailure } from "#present/describe-failure.ts";
import { formatAttempt } from "#report/format-attempt.ts";
import { findAttempts } from "./find-attempts.ts";

export function whyCommand({ logPath, show }: Pick<CommandDeps, "logPath" | "show">): Command {
  return new Command("why")
    .description("Explain how a word was added, or why it was not")
    .argument("[text...]", "word or phrase; without it, the last attempt")
    .action(async (words: string[]) => {
      const found = await findAttempts(logPath, words.length > 0 ? words.join(" ") : undefined);
      if (!found.ok) {
        show(describeFailure(found.error.message));
        return;
      }
      const text = found.value.map(formatAttempt).join("\n\n");
      show({ messages: [{ kind: "plain", text }], failed: false });
    });
}
