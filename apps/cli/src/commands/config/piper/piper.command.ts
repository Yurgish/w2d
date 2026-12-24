import { Command, InvalidArgumentError, Option } from "commander";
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
    .addOption(
      new Option(
        "--speaker <number>",
        "which speaker of a voice made from many people, from 0",
      ).argParser(parseSpeaker),
    )
    .option("--off", "stop using it; the files stay, so it turns on again at once")
    .option("--remove", "stop using it and delete its files")
    .action(
      async (
        voice: string | undefined,
        {
          speaker,
          off = false,
          remove = false,
        }: { speaker?: number; off?: boolean; remove?: boolean },
      ) => {
        const outcome = await configurePiper({ voice, speaker, off, remove });
        show(
          outcome.ok
            ? formatPiperOutcome(outcome.value)
            : describeFailure(describeCliError(outcome.error)),
        );
      },
    );
}

function parseSpeaker(value: string): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new InvalidArgumentError("It must be a whole number from 0.");
  }
  return number;
}
