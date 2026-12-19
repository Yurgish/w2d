import { checkAnki } from "@w2d/deck-anki-connect";
import { currentSystem } from "#anki/current-system.ts";
import type { Config } from "#config/config.schema.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { diagnoseDeckError } from "./diagnose-deck-error.ts";

/** `undefined` if Anki answers. */
export async function findAnkiProblem(anki: Config["anki"]): Promise<Diagnosis | undefined> {
  const system = currentSystem();
  const checked = await checkAnki(anki, { apiKey: system.env.W2D_ANKI_API_KEY });
  return checked.ok ? undefined : diagnoseDeckError(checked.error, anki.url, system);
}
