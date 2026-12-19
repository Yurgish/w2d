import { formatSenses } from "#add/describe-duplicate.ts";
import type { Attempt } from "#log/attempt.schema.ts";
import { describeError } from "#present/describe-error.ts";
import { formatNote } from "./format-note.ts";
import { formatSection } from "./format-section.ts";

/** What the word became, in a few words. */
export function formatOutcome({ result }: Attempt): string {
  const notes = result.status === "finished" ? result.notes : [];
  const saved = notes.flatMap((note) => (note.status === "failed" ? [] : [note]));
  const [first] = saved;
  if (!first) {
    return "not added";
  }
  return notes.length === 1
    ? `${first.status === "replaced" ? "replaced in" : "added to"} ${first.deck}`
    : `${saved.length} of ${notes.length} notes in ${first.deck}`;
}

/** Empty if there are several notes: then each one tells about itself. */
export function formatReason({ result }: Attempt): string[] {
  const failure =
    result.status === "finished" && result.notes.length === 1 ? result.notes[0] : result;
  return failure?.status === "failed"
    ? formatSection("Reason:", [describeError(failure.error)])
    : [];
}

export function formatNotes(attempt: Attempt): string[] {
  const { result } = attempt;
  const notes = result.status === "finished" ? result.notes : [];
  return notes.flatMap((note) => {
    const isOnly = notes.length === 1;
    if (note.status === "failed") {
      return isOnly
        ? []
        : [`  Not added: ${formatSenses(note.translations)}: ${describeError(note.error)}`];
    }
    const title = note.status === "replaced" ? "Replaced" : "Added";
    return [
      ...(isOnly ? [] : [`  ${title}: ${formatSenses(note.translations)}`]),
      ...formatNote(attempt, note),
    ];
  });
}
