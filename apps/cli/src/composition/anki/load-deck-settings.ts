import type { DeckSettings } from "@w2d/deck-anki-connect";
import { readCardStyles } from "#adapters/card-styles/read-card-styles.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import { createDeckSettings } from "./create-deck-settings.ts";

export async function loadDeckSettings(
  config: Config,
  { cardStylesPath, env }: Pick<Environment, "cardStylesPath" | "env">,
): Promise<DeckSettings> {
  const settings = createDeckSettings(config, await readCardStyles(cardStylesPath));
  const { noteType } = settings;
  // Only for development: trying a new look must not change the user's own cards.
  const name = `${noteType.name}${env.W2D_NOTE_TYPE_SUFFIX ?? ""}`;
  return { ...settings, noteType: { ...noteType, name } };
}
