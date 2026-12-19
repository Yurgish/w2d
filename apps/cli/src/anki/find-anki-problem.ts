import { checkAnki } from "@w2d/deck-anki-connect";
import type { Config } from "#config/config.schema.ts";
import type { AnkiHelp } from "./anki-help.types.ts";
import { currentSystem } from "./current-system.ts";
import { explainAnkiError } from "./explain-anki-error.ts";

/** `undefined` if Anki answers. */
export async function findAnkiProblem(anki: Config["anki"]): Promise<AnkiHelp | undefined> {
  const system = currentSystem();
  const checked = await checkAnki(anki, { apiKey: system.env.W2D_ANKI_API_KEY });
  return checked.ok ? undefined : explainAnkiError(checked.error, anki.url, system);
}
