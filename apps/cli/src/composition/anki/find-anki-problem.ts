import type { AnkiSystem } from "@w2d/deck-anki-connect";
import { checkAnki } from "@w2d/deck-anki-connect";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { diagnoseDeckError } from "./diagnose-deck-error.ts";

/** `undefined` if Anki answers. */
export async function findAnkiProblem(
  anki: Config["anki"],
  system: AnkiSystem,
): Promise<Diagnosis | undefined> {
  const checked = await checkAnki(anki, { apiKey: system.env.W2D_ANKI_API_KEY });
  return checked.ok ? undefined : diagnoseDeckError(checked.error, anki.url, system);
}
