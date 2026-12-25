import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import { buildSampleFields } from "./build-sample-fields.ts";
import { renderCard } from "./render-card.ts";
import { samplesFor } from "./samples/samples-for.ts";

/** A word with several meanings as plain HTML, to check in Anki how its apps show our markup. */
export function createTestCard(language: string): { front: string; back: string; css: string } {
  const { templates, css } = createNoteType(PRESETS.intermediate, language);
  const [forward] = templates;
  const sample = samplesFor(language).find(({ data }) => data.senses.length > 1);
  if (!forward || !sample) {
    throw new Error(`No word with several meanings in the samples for "${language}"`);
  }
  return { ...renderCard(forward, buildSampleFields(sample, language, "learning")), css };
}
