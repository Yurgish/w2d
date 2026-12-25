import { Argument, Command } from "commander";
import { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatConfigResult } from "#present/config/format-config-result.ts";

export function audioCommand({
  configureAudio,
  show,
}: Pick<CommandDeps, "configureAudio" | "show">): Command {
  return new Command("audio")
    .description("Choose where audio and transcriptions come from, or turn them off")
    .addArgument(
      new Argument("[sources...]", "the sources in the order they are asked").choices(
        SourceName.options,
      ),
    )
    .option("--off", "no audio and no transcriptions for new notes")
    .action(async (sources: SourceName[], { off = false }: { off?: boolean }) => {
      const outcome = await configureAudio({ sources, off });
      show(formatConfigResult(outcome));
    });
}
