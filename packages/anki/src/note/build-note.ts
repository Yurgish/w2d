import type { Analysis, LookupInput, Profile, Result } from "@w2d/core";
import { err, ok, primaryLanguage } from "@w2d/core";
import { escapeHtml } from "../format/escape-html.ts";
import { formatExamples } from "../format/format-examples.ts";
import { formatForms } from "../format/format-forms.ts";
import { formatList } from "../format/format-list.ts";
import { formatNotes } from "../format/format-notes.ts";
import { formatPartOfSpeech } from "../format/format-part-of-speech.ts";
import { formatWord } from "../format/format-word.ts";
import { uniqueNonEmpty } from "../format/unique-non-empty.ts";
import type { BuildNoteError, NoteDraft } from "./build-note.types.ts";
import { buildTags } from "./build-tags.ts";
import { lemmaLanguage } from "./lemma-language.ts";
import { NoteOptions } from "./note-options.schema.ts";

const META_VERSION = 1;

/** Stores everything the AI returned: the card templates decide what is shown. */
export function buildNote(
  analysis: Analysis,
  input: LookupInput,
  profile: Profile,
  options: NoteOptions = {},
): Result<NoteDraft, BuildNoteError> {
  if (analysis.status !== "ok") {
    return err({ code: "analysis_not_ok", status: analysis.status });
  }

  const { addReverse } = NoteOptions.parse(options);
  const { entryType, senses } = analysis;
  const nativeLang = input.targetLang ?? profile.nativeLang;
  const lemmaLang = lemmaLanguage(analysis, nativeLang, profile);
  const language = primaryLanguage(lemmaLang);
  const isSentence = entryType === "sentence" || entryType === "proverb";
  const hasNativeDefinition = senses.some((sense) => sense.definitionL1 !== null);

  const word = formatWord(analysis, language);

  return ok({
    word,
    fields: {
      Word: escapeHtml(word),
      Reading: escapeHtml(analysis.reading ?? ""),
      PartOfSpeech: formatPartOfSpeech(analysis),
      Forms: formatForms(analysis),
      Translation: formatList(senses.map((sense) => sense.translations.join(", "))),
      Definition: formatList(senses.map((sense) => sense.definition)),
      // A gap would shift the numbers, so a missing definition is replaced.
      DefinitionNative: hasNativeDefinition
        ? formatList(senses.map((sense) => sense.definitionL1 ?? sense.definition))
        : "",
      Examples: formatExamples(senses),
      ExampleMasked: "",
      Synonyms: escapeHtml(uniqueNonEmpty(senses.flatMap((sense) => sense.synonyms)).join(", ")),
      Antonyms: escapeHtml(uniqueNonEmpty(senses.flatMap((sense) => sense.antonyms)).join(", ")),
      // With a highlight, the text itself is the sentence.
      Context: escapeHtml(input.context ?? (input.highlight ? input.text : "")),
      Notes: formatNotes(analysis),
      Audio: "",
      AudioSource: "",
      Image: "",
      AddReverse: addReverse && !isSentence ? "y" : "",
      W2dMeta: escapeHtml(JSON.stringify({ v: META_VERSION, src: lemmaLang, dst: nativeLang })),
    },
    tags: buildTags(analysis, language),
  });
}
