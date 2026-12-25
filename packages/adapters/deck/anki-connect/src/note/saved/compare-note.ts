import { primaryLanguage } from "@w2d/core";
import { escapeHtml } from "#format/escape-html.ts";
import { readJsonField } from "#format/read-json-field.ts";
import type { LabelChoice } from "#labels/label-choice.schema.ts";
import { chosenLanguage, labelLanguage, labelsFor } from "#labels/labels-for.ts";
import { buildTextFields } from "#note/text/build-text-fields.ts";
import { hashFields } from "#note/text/hash-fields.ts";
import { readSenseData } from "#senses/sense-data-field.ts";
import type { NoteComparison } from "./note-comparison.types.ts";
import { NOTE_VERSION, NoteMeta } from "./note-meta.schema.ts";

const AnyVersion = NoteMeta.pick({ v: true });

/** Compares a note with what the program would write now from the data inside it. */
export function compareNote(
  fields: Readonly<Record<string, string>>,
  labels: LabelChoice,
): NoteComparison {
  const { W2dMeta = "", SenseData = "" } = fields;
  const version = readJsonField(W2dMeta, AnyVersion)?.v;
  if (version !== undefined && version > NOTE_VERSION) {
    return { status: "newer" };
  }
  const meta = readJsonField(W2dMeta, NoteMeta);
  const data = readSenseData(SenseData);
  if (!meta || !data) {
    return { status: "unreadable" };
  }

  const labelLang = labelLanguage(chosenLanguage(labels, { learning: meta.src, native: meta.dst }));
  const built = buildTextFields(data, {
    language: primaryLanguage(meta.src),
    labels: labelsFor(labelLang),
  });
  // By hashes, because they do not depend on how Anki writes an accent.
  const wanted = hashFields(built);
  const actual = hashFields(fields);
  const different = Object.entries(built).filter(([name]) => actual[name] !== wanted[name]);
  const isOurs = (name: string) => actual[name] === meta.hashes[name];
  const outdated = Object.fromEntries(different.filter(([name]) => isOurs(name)));
  const edited = different.flatMap(([name]) => (isOurs(name) ? [] : name));
  const nextMeta: NoteMeta = {
    ...meta,
    // With an edited field a part of the note stays as it was.
    ...(edited.length === 0 && { v: NOTE_VERSION, labels: labelLang }),
    // An edited field keeps its old hash, otherwise the next run would take it for ours.
    hashes: { ...meta.hashes, ...hashFields(outdated) },
  };
  return { status: "compared", outdated, meta: escapeHtml(JSON.stringify(nextMeta)), edited };
}
