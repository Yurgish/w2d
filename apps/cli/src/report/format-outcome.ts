import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { describeError } from "#present/describe-error.ts";
import { formatTranslations } from "#present/format-senses.ts";
import { formatNote } from "./format-note.ts";
import { formatSection } from "./format-section.ts";

type Note = Extract<Attempt["result"], { status: "finished" }>["notes"][number];

/** What the word became, in a few words. */
export function formatOutcome(attempt: Attempt): string {
  const notes = notesOf(attempt);
  const saved = notes.filter((note) => note.status !== "failed");
  const [first] = saved;
  if (!first) {
    return "not added";
  }
  if (notes.length > 1) {
    return `${saved.length} of ${notes.length} notes in ${first.deck}`;
  }
  return first.status === "replaced" ? `replaced in ${first.deck}` : `added to ${first.deck}`;
}

/** Why nothing was added. Several notes tell about themselves in `formatNotes`. */
export function formatReason(attempt: Attempt): string[] {
  const notes = notesOf(attempt);
  const [result] = notes.length === 1 ? notes : [attempt.result];
  return result?.status === "failed" ? formatSection("Reason:", [describeError(result.error)]) : [];
}

export function formatNotes(attempt: Attempt): string[] {
  const notes = notesOf(attempt);
  if (notes.length > 1) {
    return notes.flatMap((note) => formatOneOfSeveral(attempt, note));
  }
  const [only] = notes;
  return only && only.status !== "failed" ? formatNote(attempt, only) : [];
}

function formatOneOfSeveral(attempt: Attempt, note: Note): string[] {
  const about = formatTranslations(note.translations);
  if (note.status === "failed") {
    return [`  Not added: ${about}: ${describeError(note.error)}`];
  }
  const title = note.status === "replaced" ? "Replaced" : "Added";
  return [`  ${title}: ${about}`, ...formatNote(attempt, note)];
}

function notesOf({ result }: Attempt): readonly Note[] {
  return result.status === "finished" ? result.notes : [];
}
