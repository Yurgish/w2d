import { labelsFor } from "#labels/labels-for.ts";
import type { CardField } from "#note/note-fields.ts";
import { buildTextFields } from "#note/text/build-text-fields.ts";
import type { Sample } from "./samples/sample.types.ts";

/** The fields that a note with this word has in Anki. */
export function buildSampleFields(
  { data, reading, context = "" }: Sample,
  language: string,
): Partial<Record<CardField, string>> {
  return {
    ...buildTextFields(data, { language, labels: labelsFor(language) }),
    Reading: reading,
    Context: context,
    // Anki has a button here.
    Audio: "▶",
    AudioSource: "Jane Doe · CC BY-SA 4.0 · wikimedia",
    AddReverse: "y",
  };
}
