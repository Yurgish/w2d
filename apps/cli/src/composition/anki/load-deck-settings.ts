import type { DeckSettings } from "@w2d/deck-anki-connect";
import { readCardStyles } from "#adapters/card-styles/read-card-styles.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import { createDeckSettings } from "./create-deck-settings.ts";

export async function loadDeckSettings(
  config: Config,
  { cardStylesPath }: Pick<Environment, "cardStylesPath">,
): Promise<DeckSettings> {
  return createDeckSettings(config, await readCardStyles(cardStylesPath));
}
