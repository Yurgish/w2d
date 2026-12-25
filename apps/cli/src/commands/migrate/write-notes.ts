import type { FoundNote } from "@w2d/deck-anki-connect";
import type { WriteProblem } from "#present/migrate/migration.types.ts";
import type { MigrateDeps } from "./migrate.types.ts";

export interface NoteWrite {
  readonly note: FoundNote;
  readonly word: string;
  readonly next: Readonly<Record<string, string>>;
}

/** Stops at the first problem: another run of the same command goes on with the rest. */
export async function writeNotes(
  writes: readonly NoteWrite[],
  whenCancelled: string,
  deps: Pick<MigrateDeps, "terminal" | "updateNote">,
): Promise<WriteProblem | undefined> {
  const progress = deps.terminal.progress(whenCancelled);
  try {
    for (const [done, { note, word, next }] of writes.entries()) {
      progress.show(`Updating notes: ${done + 1} of ${writes.length}`);
      const saved = await deps.updateNote(note, next);
      if (!saved.ok) {
        return { word, done, total: writes.length, diagnosis: saved.error };
      }
    }
    return undefined;
  } finally {
    progress.hide();
  }
}
