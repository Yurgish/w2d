import type { DeckError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { InstalledNoteType } from "@w2d/deck-anki-connect";
import { checkNoteType, writeLook } from "@w2d/deck-anki-connect";
import type { LookChange } from "#adapters/card-backups/card-backups.types.ts";
import { openCardBackups } from "#adapters/card-backups/open-card-backups.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { diagnoseDeckError } from "#composition/anki/diagnose-deck-error.ts";
import { loadDeckSettings } from "#composition/anki/load-deck-settings.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

/** The cards of the language that the user learns: in the settings, in Anki, and in the backups. */
export async function openCards(config: Config, environment: Environment) {
  const { anki, profile } = config;
  const { noteType } = await loadDeckSettings(config, environment);
  const backups = openCardBackups(environment.cardBackupsFolder);
  const deps = { apiKey: environment.env.W2D_ANKI_API_KEY };
  const diagnose = (error: DeckError) => diagnoseDeckError(error, anki.url, environment);

  return {
    /** As the settings describe it. */
    noteType,
    backups: () => backups.read(profile.learningLang),
    async check(): Promise<Result<InstalledNoteType, Diagnosis>> {
      const checked = await checkNoteType(anki, noteType, deps);
      return checked.ok ? checked : err(diagnose(checked.error));
    },
    /** Without a backup nothing changes in Anki. Returns what went wrong there. */
    async change(change: LookChange): Promise<Result<Diagnosis | undefined, CliError>> {
      const saved = await backups.add(profile.learningLang, change);
      if (!saved.ok) {
        return saved;
      }
      const written = await writeLook(anki, noteType.name, change.next, deps);
      return ok(written.ok ? undefined : diagnose(written.error));
    },
  };
}
