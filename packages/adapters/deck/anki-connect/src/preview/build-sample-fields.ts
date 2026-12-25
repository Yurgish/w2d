import type { LabelChoice } from "#labels/label-choice.schema.ts";
import { chosenLanguage, labelsFor } from "#labels/labels-for.ts";
import type { CardField } from "#note/note-fields.ts";
import { buildTextFields } from "#note/text/build-text-fields.ts";
import type { Sample } from "./samples/sample.types.ts";

/** The samples are translated into it. */
const SAMPLE_NATIVE = "uk";

/** The fields that a note with this word has in Anki. */
export function buildSampleFields(
  { data, reading, context = "" }: Sample,
  language: string,
  labels: LabelChoice,
): Partial<Record<CardField, string>> {
  const labelLanguage = chosenLanguage(labels, { learning: language, native: SAMPLE_NATIVE });
  return {
    ...buildTextFields(data, { language, labels: labelsFor(labelLanguage) }),
    Reading: reading,
    Context: context,
    // Anki has a button here.
    Audio: "▶",
    AudioSource: "Jane Doe · CC BY-SA 4.0 · wikimedia",
    AddReverse: "y",
  };
}
