import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { NoteChange } from "#adapters/note-backups/note-backups.types.ts";
import { formatPlan } from "#present/migrate/format-plan.ts";
import type {
  MigrationCopies,
  MigrationOutcome,
  MigrationPlan,
  NoteUpdate,
} from "#present/migrate/migration.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { MigrateDeps, MigrateRequest } from "./migrate.types.ts";
import { planMigration } from "./plan-migration.ts";

/** Writes the notes of a deck again from the data inside them. */
export async function migrateNotes(
  { yes }: Pick<MigrateRequest, "yes">,
  deps: MigrateDeps,
): Promise<Result<MigrationOutcome, CliError>> {
  const { terminal, deck, noteType } = deps;
  const plan = await readPlan(deps);
  if (!plan.ok) {
    return ok({ state: "failed", diagnosis: plan.error });
  }
  if (plan.value.total === 0) {
    return ok({ state: "no_notes", deck, noteType });
  }
  terminal.info(formatPlan(plan.value));
  if (plan.value.updates.length === 0) {
    return ok({ state: "current" });
  }
  if (!yes) {
    if (!terminal.interactive) {
      return err({ code: "confirmation_missing" });
    }
    const agreed = await terminal.confirm("Update these notes?");
    if (!agreed.ok) {
      return agreed;
    }
  }

  const at = new Date();
  const deckCopy = await terminal.withProgress("Saving a copy of the deck", () =>
    deps.copyDeck(at),
  );
  if (!deckCopy.ok) {
    return deckCopy;
  }
  // The user may have edited a note while the question was on the screen.
  const fresh = await readPlan(deps);
  if (!fresh.ok) {
    return ok({ state: "failed", diagnosis: fresh.error });
  }
  const changes = fresh.value.updates.map(toChange);
  const backup = await deps.backUpNotes(at, changes);
  return backup.ok
    ? ok(await updateAll(fresh.value.updates, { notes: backup.value, deck: deckCopy.value }, deps))
    : backup;
}

async function readPlan(deps: MigrateDeps): Promise<Result<MigrationPlan, Diagnosis>> {
  const notes = await deps.terminal.withProgress("Reading the notes", () => deps.readNotes());
  return notes.ok ? ok(planMigration(deps.deck, notes.value, deps.labels)) : notes;
}

function toChange({ note, word, outdated, meta }: NoteUpdate): NoteChange {
  const next = { ...outdated, W2dMeta: meta };
  const old = Object.fromEntries(Object.keys(next).map((name) => [name, note.fields[name] ?? ""]));
  return { id: note.id, word, old, next };
}

/** Stops at the first problem: the notes that are left can be updated by another run. */
async function updateAll(
  updates: readonly NoteUpdate[],
  copies: MigrationCopies,
  deps: MigrateDeps,
): Promise<MigrationOutcome> {
  const progress = deps.terminal.progress('Stopped. Run "w2d migrate" again to update the rest');
  try {
    for (const [updated, update] of updates.entries()) {
      progress.show(`Updating notes: ${updated + 1} of ${updates.length}`);
      const saved = await deps.updateNote(update.note, toChange(update).next);
      if (!saved.ok) {
        const { word } = update;
        const total = updates.length;
        return { state: "stopped", word, updated, total, diagnosis: saved.error, copies };
      }
    }
  } finally {
    progress.hide();
  }
  return { state: "updated", count: updates.length, copies };
}
