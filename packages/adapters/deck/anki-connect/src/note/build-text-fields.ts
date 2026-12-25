import { escapeHtml } from "#format/escape-html.ts";
import { formatCardExamples } from "#format/format-card-examples.ts";
import { formatForms } from "#format/format-forms.ts";
import { formatList } from "#format/format-list.ts";
import { formatNotes } from "#format/format-notes.ts";
import { formatPartOfSpeech } from "#format/format-part-of-speech.ts";
import { formatWord } from "#format/format-word.ts";
import { uniqueNonEmpty } from "#format/unique-non-empty.ts";
import type { Labels } from "#labels/labels.types.ts";
import { buildSenses } from "#senses/build-senses.ts";
import type { SenseData } from "#senses/sense-data.schema.ts";

interface TextOptions {
  /** The language of the word, not of the labels. */
  readonly language: string;
  readonly labels: Labels;
}

/** Everything on a card that comes from the AI, except the reading, which shares its field with IPA. */
export function buildTextFields(data: SenseData, options: TextOptions) {
  return {
    ...buildCommonFields(data, options),
    Examples: formatCardExamples(data.senses),
    Notes: formatNotes(data, options.labels),
    Senses: buildSenses(data, options.labels),
  };
}

/** The fields that look the same in the old note type, apart from the labels. */
export function buildCommonFields(data: SenseData, { language, labels }: TextOptions) {
  const { senses } = data;
  const hasNativeDefinition = senses.some((sense) => sense.definitionL1 !== null);
  return {
    Word: escapeHtml(formatWord(data, language)),
    PartOfSpeech: formatPartOfSpeech(data, labels),
    Forms: formatForms(data, labels),
    Translation: formatList(senses.map((sense) => sense.translations.join(", "))),
    Definition: formatList(senses.map((sense) => sense.definition)),
    // A gap would shift the numbers, so a missing definition is replaced.
    DefinitionNative: hasNativeDefinition
      ? formatList(senses.map((sense) => sense.definitionL1 ?? sense.definition))
      : "",
    Synonyms: escapeHtml(uniqueNonEmpty(senses.flatMap((sense) => sense.synonyms)).join(", ")),
    Antonyms: escapeHtml(uniqueNonEmpty(senses.flatMap((sense) => sense.antonyms)).join(", ")),
  };
}
