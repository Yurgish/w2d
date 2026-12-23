import { Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { formatPiperOutcome } from "#present/format-piper-outcome.ts";

export function piperCommand({
  configurePiper,
  show,
}: Pick<CommandDeps, "configurePiper" | "show">): Command {
  return new Command("piper")
    .description("Choose the voice program that says the words nobody recorded")
    .argument("[voice]", "a voice for the language you learn, e.g. en_GB-alba-medium")
    .option("--off", "stop using it; the files stay, so it turns on again at once")
    .option("--remove", "stop using it and delete its files")
    .action(
      async (
        voice: string | undefined,
        { off = false, remove = false }: { off?: boolean; remove?: boolean },
      ) => {
        const outcome = await configurePiper({ voice, off, remove });
        show(
          outcome.ok
            ? formatPiperOutcome(outcome.value)
            : describeFailure(describeCliError(outcome.error)),
        );
      },
    );
}
