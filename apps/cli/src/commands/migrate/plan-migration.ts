import type { FoundNote, LabelChoice } from "@w2d/deck-anki-connect";
import { compareNote, htmlToLines } from "@w2d/deck-anki-connect";
import type { MigrationPlan } from "#present/migrate/migration.types.ts";

export function planMigration(
  deck: string,
  notes: readonly FoundNote[],
  labels: LabelChoice,
): MigrationPlan {
  const compared = notes.map((note) => ({
    note,
    word: htmlToLines(note.fields.Word ?? "").join(" ") || `note ${note.id}`,
    comparison: compareNote(note.fields, labels),
  }));
  const wordsOf = (status: "unreadable" | "newer") =>
    compared.flatMap(({ word, comparison }) => (comparison.status === status ? word : []));

  return {
    deck,
    total: notes.length,
    updates: compared.flatMap(({ note, word, comparison }) =>
      comparison.status === "compared" && Object.keys(comparison.outdated).length > 0
        ? { note, word, outdated: comparison.outdated, meta: comparison.meta }
        : [],
    ),
    edited: compared.flatMap(({ word, comparison }) =>
      comparison.status === "compared" && comparison.edited.length > 0
        ? { word, fields: comparison.edited }
        : [],
    ),
    unreadable: wordsOf("unreadable"),
    newer: wordsOf("newer"),
  };
}
