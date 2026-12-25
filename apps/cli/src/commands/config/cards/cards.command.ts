import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { PresetId } from "@w2d/deck-anki-connect";
import { PRESET_IDS } from "@w2d/deck-anki-connect";
import { Argument, Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatConfigResult } from "#present/config/format-config-result.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { CardsRequest } from "./cards-request.types.ts";

interface Flags {
  readonly apply?: boolean;
}

export function cardsCommand({
  configureCards,
  show,
}: Pick<CommandDeps, "configureCards" | "show">): Command {
  return new Command("cards")
    .description("Choose what the cards of the language you learn show, also the ones you have")
    .addArgument(new Argument("[preset]", "a ready look; nothing is asked").choices(PRESET_IDS))
    .option("--apply", "update the cards in Anki after you changed the settings by hand")
    .action(async (preset: PresetId | undefined, flags: Flags) => {
      const request = readRequest(preset, flags);
      show(formatConfigResult(request.ok ? await configureCards(request.value) : request));
    });
}

function readRequest(
  preset: PresetId | undefined,
  { apply = false }: Flags,
): Result<CardsRequest, CliError> {
  if (preset === undefined) {
    return ok({ kind: apply ? "apply" : "ask" });
  }
  return apply ? err({ code: "preset_and_option" }) : ok({ kind: "preset", preset });
}
