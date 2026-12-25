import { Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatConfigResult } from "#present/config/format-config-result.ts";

export function deckCommand({
  configureDeck,
  show,
}: Pick<CommandDeps, "configureDeck" | "show">): Command {
  return new Command("deck")
    .description("Choose the Anki deck for new notes")
    .argument("[name]", 'a deck, new or one you have; "::" puts it inside another one')
    .action(async (deck: string | undefined) => {
      const outcome = await configureDeck({ deck });
      show(formatConfigResult(outcome));
    });
}
