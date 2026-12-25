import { Command, Option } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatMigration } from "#present/migrate/format-migration.ts";

interface Flags {
  readonly yes?: boolean;
  readonly undo?: boolean;
  readonly deck?: string;
}

export function migrateCommand({ migrate, show }: Pick<CommandDeps, "migrate" | "show">): Command {
  return new Command("migrate")
    .description("Update the notes you already have to how w2d writes them now, without AI")
    .option("-y, --yes", "do not ask before the change")
    .option("--undo", "bring back the texts from before a run")
    .addOption(new Option("-d, --deck <name>", "Anki deck for this time").env("W2D_ANKI_DECK"))
    .action(async ({ yes = false, undo = false, deck }: Flags) => {
      show(formatMigration(await migrate({ yes, undo, deck })));
    });
}
