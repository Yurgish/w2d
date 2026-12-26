import type { DeckEntry, Result } from "@w2d/core";
import { err, lemmaLanguage, ok, primaryLanguage } from "@w2d/core";
import { escapeHtml } from "#format/escape-html.ts";
import { formatWord } from "#format/format-word.ts";
import { uniqueNonEmpty } from "#format/unique-non-empty.ts";
import { chosenLanguage } from "#labels/labels-for.ts";
import { buildImage } from "./build-image.ts";
import type { BuildNoteError, NoteDraft, NoteFormat, NoteSettings } from "./build-note.types.ts";
import { buildTags } from "./build-tags.ts";
import { NoteOptions } from "./note-options.schema.ts";
import { buildPronunciation } from "./pronunciation/build-pronunciation.ts";
import { fillText } from "./text/fill-text.ts";

/** Stores everything the AI returned: the card templates decide what is shown. */
export function buildNote(
  { analysis, input, pronunciation, image }: DeckEntry,
  format: NoteFormat,
  { profile, note: options = {}, labels = "learning" }: NoteSettings,
): Result<NoteDraft, BuildNoteError> {
  if (analysis.status !== "ok") {
    return err({ code: "analysis_not_ok", status: analysis.status });
  }

  const { addReverse } = NoteOptions.parse(options);
  const { entryType } = analysis;
  const nativeLang = input.targetLang ?? profile.nativeLang;
  const lemmaLang = lemmaLanguage(analysis, nativeLang, profile);
  const language = primaryLanguage(lemmaLang);
  const isSentence = entryType === "sentence" || entryType === "proverb";

  const text = fillText(format, analysis, {
    language,
    labels: chosenLanguage(labels, { learning: lemmaLang, native: nativeLang }),
  });
  const sound = buildPronunciation(pronunciation, analysis.lemma, language);
  const picture = image && buildImage(image);
  const meta = {
    v: text.version,
    src: lemmaLang,
    dst: nativeLang,
    ...text.meta,
    ...sound.origin,
  };

  return ok({
    word: formatWord(analysis, language),
    fields: {
      ...text.fields,
      Reading: escapeHtml(uniqueNonEmpty([analysis.reading ?? "", sound.ipa]).join(" · ")),
      ExampleMasked: "",
      // With a highlight, the text itself is the sentence.
      Context: escapeHtml(input.context ?? (input.highlight ? input.text : "")),
      Audio: sound.audio,
      AudioSource: sound.audioSource,
      Image: picture?.html ?? "",
      AddReverse: addReverse && !isSentence ? "y" : "",
      W2dMeta: escapeHtml(JSON.stringify(meta)),
    },
    tags: buildTags(analysis, language),
    media: [sound.media, picture?.media].filter((file) => file !== undefined),
  });
}
