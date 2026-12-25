import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { hashLook, signNoteType } from "@w2d/deck-anki-connect";
import { languageCards, withLanguageCards } from "#adapters/config-file/cards/language-cards.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import { askBackup } from "#adapters/terminal/ask-backup.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { askReplaceEdited } from "#commands/setup/cards/ask-replace-edited.ts";
import { loadDeckSettings } from "#composition/anki/load-deck-settings.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { CardsResult, ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { openCards } from "./open-cards.ts";

/** Brings back an old look with its settings. The look that was there can be brought back too. */
export async function undoCards(
  config: Config,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<ConfigOutcome, CliError>> {
  const { learningLang } = config.profile;
  const cards = await openCards(config, environment);
  const { name } = cards.noteType;
  const outcome = (result: CardsResult) => ok({ kind: "cards" as const, noteType: name, result });

  const saved = await cards.backups();
  if (!saved.ok) {
    return saved;
  }
  const { backups, written } = saved.value;
  if (backups.length === 0) {
    return err({ code: "no_card_backup" });
  }
  const installed = await cards.check();
  if (!installed.ok) {
    return outcome({ state: "failed", during: "undo", diagnosis: installed.error });
  }
  if (installed.value.state === "missing" || installed.value.state === "newer") {
    return outcome({ state: installed.value.state });
  }
  const { state, look } = installed.value;
  // A restored look can have old edits of the user: those are in the backups already.
  if (state === "edited" && hashLook(look) !== written) {
    if (!terminal.interactive) {
      return outcome({ state: "edited" });
    }
    if (!(await askReplaceEdited(name, terminal))) {
      return outcome({ state: "kept" });
    }
  }
  const backup = await askBackup(
    "Bring back the cards as they were before which change?",
    backups,
    terminal,
  );
  if (!backup.ok) {
    return backup;
  }
  const problem = await cards.change({
    old: { look, cards: languageCards(config.cards, learningLang) },
    next: backup.value.look,
    restores: backup.value,
  });
  if (!problem.ok) {
    return problem;
  }
  if (problem.value) {
    return outcome({ state: "failed", during: "undo", diagnosis: problem.value });
  }
  const updated = await updateConfigFile(environment.configPath, (file) => ({
    ...file,
    cards: withLanguageCards(config.cards, learningLang, backup.value.cards ?? undefined),
  }));
  if (!updated.ok) {
    return updated;
  }
  const { noteType } = await loadDeckSettings(updated.value, environment);
  const isAsSettings = hashLook(signNoteType(noteType)) === hashLook(backup.value.look);
  return outcome({ state: "restored", isAsSettings });
}
