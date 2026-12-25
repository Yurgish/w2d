import { Command } from "commander";
import { version } from "#shared/version.ts";
import { addCommand } from "./add/add.command.ts";
import { formatCommand } from "./add/format/format.command.ts";
import type { CommandDeps } from "./commands.types.ts";
import { configCommand } from "./config/config.command.ts";
import { helpText } from "./help-text.ts";
import { migrateCommand } from "./migrate/migrate.command.ts";
import { setupCommand } from "./setup/setup.command.ts";
import { whyCommand } from "./why/why.command.ts";

export function createProgram(deps: CommandDeps): Command {
  return new Command("w2d")
    .description("Turn words into Anki notes with AI")
    .version(version, "-v, --version", "show the version")
    .helpCommand(false)
    .addHelpText("after", helpText)
    .addCommand(addCommand(deps))
    .addCommand(formatCommand(deps))
    .addCommand(setupCommand(deps))
    .addCommand(configCommand(deps))
    .addCommand(migrateCommand(deps))
    .addCommand(whyCommand(deps));
}
