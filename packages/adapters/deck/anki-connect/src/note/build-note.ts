import type { Analysis, LookupInput, Profile, Result, WordPronunciation } from "@w2d/core";
import { err, lemmaLanguage, ok, primaryLanguage } from "@w2d/core";
import { escapeHtml } from "#format/escape-html.ts";
import { formatExamples } from "#format/format-examples.ts";
import { formatOldNotes } from "#format/format-notes.ts";
import { formatWord } from "#format/format-word.ts";
import { uniqueNonEmpty } from "#format/unique-non-empty.ts";
import { vocabV1 } from "#labels/vocab-v1.ts";
import type { BuildNoteError, NoteDraft } from "./build-note.types.ts";
import { buildTags } from "./build-tags.ts";
import { buildCommonFields } from "./build-text-fields.ts";
import { NoteOptions } from "./note-options.schema.ts";
import { buildPronunciation } from "./pronunciation/build-pronunciation.ts";

const META_VERSION = 2;

/** Stores everything the AI returned: the card templates decide what is shown. */
export function buildNote(
  analysis: Analysis,
  input: LookupInput,
  profile: Profile,
  options: NoteOptions = {},
  pronunciation?: WordPronunciation,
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

  const word = formatWord(analysis, language);
  const sound = buildPronunciation(pronunciation, analysis.lemma, language);
  const meta = { v: META_VERSION, src: lemmaLang, dst: nativeLang, ...sound.origin };

  return ok({
    word,
    fields: {
      ...buildCommonFields(analysis, { language, labels: vocabV1 }),
      Reading: escapeHtml(uniqueNonEmpty([analysis.reading ?? "", sound.ipa]).join(" · ")),
      Examples: formatExamples(senses),
      ExampleMasked: "",
      // With a highlight, the text itself is the sentence.
      Context: escapeHtml(input.context ?? (input.highlight ? input.text : "")),
      Notes: formatOldNotes(analysis),
      Audio: sound.audio,
      AudioSource: sound.audioSource,
      Image: "",
      AddReverse: addReverse && !isSentence ? "y" : "",
      W2dMeta: escapeHtml(JSON.stringify(meta)),
    },
    tags: buildTags(analysis, language),
    ...(sound.media && { media: sound.media }),
  });
}
