import { htmlToLines } from "@w2d/deck-anki-connect";
import type { MigrationPlan, NoteUpdate } from "./migration.types.ts";

/** What `w2d migrate` is going to do, and what it leaves. */
export function formatPlan({
  deck,
  total,
  updates,
  edited,
  unreadable,
  newer,
}: MigrationPlan): string {
  const edits = edited.map(({ word, fields }) => `"${word}" (${fields.join(", ")})`).join(", ");
  return [
    `${updates.length} of ${total} notes in the deck "${deck}" are out of date`,
    updates.length > 0 && formatExample(updates),
    edited.length > 0 && `You edited these fields, so they stay as they are: ${edits}`,
    unreadable.length > 0 &&
      `These notes stay because their data cannot be read: ${list(unreadable)}`,
    newer.length > 0 &&
      `These notes stay because a newer version of w2d wrote them: ${list(newer)}. Update w2d: npm install --global words2deck`,
  ]
    .filter((part) => part !== false)
    .join("\n\n");
}

function list(words: readonly string[]): string {
  return words.map((word) => `"${word}"`).join(", ");
}

/** The first difference that can be read; often only the HTML differs. */
function formatExample(updates: readonly NoteUpdate[]): string {
  for (const { note, word, outdated } of updates) {
    for (const [name, html] of Object.entries(outdated)) {
      const before = htmlToLines(note.fields[name] ?? "");
      const after = htmlToLines(html);
      const length = Math.max(before.length, after.length);
      const line = Array.from({ length }, (_, index) => index).find(
        (index) => before[index] !== after[index],
      );
      if (line !== undefined) {
        return `For example, "${word}", ${name}:\n  now:   ${before[line] ?? "–"}\n  after: ${after[line] ?? "–"}`;
      }
    }
  }
  return "The words on them stay the same: only how they are laid out changes";
}
