import type { Analysis } from "@w2d/core";
import { formatExamples } from "#format/format-examples.ts";
import { formatOldNotes } from "#format/format-notes.ts";
import { labelLanguage, labelsFor } from "#labels/labels-for.ts";
import { vocabV1 } from "#labels/vocab-v1.ts";
import type { NoteFormat } from "#note/build-note.types.ts";
import { NOTE_VERSION } from "#note/saved/note-meta.schema.ts";
import { writeSenseData } from "#senses/sense-data-field.ts";
import { toSenseData } from "#senses/to-sense-data.ts";
import { buildCommonFields, buildTextFields } from "./build-text-fields.ts";
import { hashFields } from "./hash-fields.ts";

interface TextLanguages {
  /** The main code of the language of the word. */
  readonly language: string;
  readonly labels: string;
}

/** What the AI gave, as fields of the format, and what to remember about them. */
export function fillText(format: NoteFormat, analysis: Analysis, languages: TextLanguages) {
  const { language } = languages;
  if (format === "vocab-v1") {
    return {
      version: 2,
      fields: {
        ...buildCommonFields(analysis, { language, labels: vocabV1 }),
        Examples: formatExamples(analysis.senses),
        Notes: formatOldNotes(analysis),
      },
    };
  }
  const labels = labelLanguage(languages.labels);
  const data = toSenseData(analysis);
  const fields = buildTextFields(data, { language, labels: labelsFor(labels) });
  return {
    version: NOTE_VERSION,
    fields: { ...fields, SenseData: writeSenseData(data) },
    meta: { labels, hashes: hashFields(fields) },
  };
}
