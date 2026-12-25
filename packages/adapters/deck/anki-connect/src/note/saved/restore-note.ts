import { escapeHtml } from "#format/escape-html.ts";
import { readJsonField } from "#format/read-json-field.ts";
import { hashFields } from "#note/text/hash-fields.ts";
import { NoteMeta } from "./note-meta.schema.ts";
import type { NoteBefore, NoteRestoring } from "./note-restoring.types.ts";

/** Finds what to write to undo a change of a note. */
export function restoreNote(
  fields: Readonly<Record<string, string>>,
  { old, written }: NoteBefore,
): NoteRestoring {
  const actual = hashFields(fields);
  const before = hashFields(old);
  const { W2dMeta: oldMeta, ...oldTexts } = old;
  const different = Object.entries(oldTexts).filter(([name]) => actual[name] !== before[name]);
  const isAsWritten = (name: string) => actual[name] === written[name];
  const texts = Object.fromEntries(different.filter(([name]) => isAsWritten(name)));
  const changedLater = different.flatMap(([name]) => (isAsWritten(name) ? [] : name));
  if (Object.keys(texts).length === 0) {
    return { next: {}, changedLater };
  }

  if (oldMeta !== undefined && changedLater.length === 0 && isAsWritten("W2dMeta")) {
    return { next: { ...texts, W2dMeta: oldMeta }, changedLater };
  }
  const meta = readJsonField(fields.W2dMeta ?? "", NoteMeta);
  if (!meta) {
    return { next: texts, changedLater };
  }
  // The rest of it describes the fields that stay.
  const nextMeta: NoteMeta = { ...meta, hashes: { ...meta.hashes, ...hashFields(texts) } };
  return { next: { ...texts, W2dMeta: escapeHtml(JSON.stringify(nextMeta)) }, changedLater };
}
