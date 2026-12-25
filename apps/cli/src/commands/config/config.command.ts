import { Command } from "commander";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { CommandMessage } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { audioCommand } from "./audio/audio.command.ts";
import { cardsCommand } from "./cards/cards.command.ts";
import { deckCommand } from "./deck/deck.command.ts";
import { modelCommand } from "./model/model.command.ts";
import { piperCommand } from "./piper/piper.command.ts";

type Deps = Pick<
  CommandDeps,
  | "configPath"
  | "configureAudio"
  | "configureCards"
  | "configureDeck"
  | "configureModel"
  | "configurePiper"
  | "openFile"
  | "show"
>;

export function configCommand({ configPath, openFile, show, ...configure }: Deps): Command {
  return new Command("config")
    .addCommand(modelCommand({ ...configure, show }))
    .addCommand(deckCommand({ ...configure, show }))
    .addCommand(cardsCommand({ ...configure, show }))
    .addCommand(audioCommand({ ...configure, show }))
    .addCommand(piperCommand({ ...configure, show }))
    .description("Show where the settings are and check them")
    .option("-o, --open", "also open the file in the program for .json files")
    .action(async ({ open = false }: { open?: boolean }) => {
      const path: CommandMessage = { kind: "path", text: configPath };
      const loaded = await loadConfig(configPath);
      if (loaded.ok && loaded.value === undefined) {
        const text = 'No settings yet: run "w2d setup"';
        show({ messages: [path, { kind: "info", text }], failed: false });
        return;
      }
      // A broken file is the one most worth opening.
      if (open) {
        openFile(configPath);
      }
      show(
        loaded.ok
          ? { messages: [path], failed: false }
          : {
              messages: [path, { kind: "error", text: describeCliError(loaded.error) }],
              failed: true,
            },
      );
    });
}
