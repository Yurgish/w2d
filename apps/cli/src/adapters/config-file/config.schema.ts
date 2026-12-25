import { primaryLanguage, TranscriptionStyle } from "@w2d/core";
import { AnkiConnectOptions, NoteOptions, SavedCardSettings } from "@w2d/deck-anki-connect";
import { LlmLimits, ProviderId } from "@w2d/llm-openai-compatible";
import { z } from "zod";
import { languageName } from "#shared/language-name.ts";
import { PiperVoice } from "./pronunciation/piper-voice.schema.ts";
import { SourceName } from "./pronunciation/source-name.schema.ts";
import { WikimediaContact } from "./pronunciation/wikimedia-contact.schema.ts";

const LanguageCode = z
  .string()
  .refine((code) => languageName(code) !== undefined, "Not a language code, use e.g. en or pt-BR");

// Strict, because people edit the file by hand: a misspelled setting must not be ignored.
export const Config = z.strictObject({
  profile: z
    .strictObject({ nativeLang: LanguageCode, learningLang: LanguageCode })
    .refine(
      ({ nativeLang, learningLang }) =>
        primaryLanguage(nativeLang) !== primaryLanguage(learningLang),
      "nativeLang and learningLang must be different languages",
    ),
  llm: z
    .strictObject({
      provider: ProviderId.default("gemini"),
      model: z.string().min(1).optional(),
      /** Each provider has its own defaults, so only the changed ones are here. */
      limits: z.partialRecord(ProviderId, LlmLimits.partial()).default({}),
    })
    .prefault({}),
  anki: z
    .strictObject({
      ...AnkiConnectOptions.shape,
      /** If not set, the name comes from the language pair. */
      deck: z.string().min(1).optional(),
    })
    .prefault({}),
  note: NoteOptions.strict().prefault({}),
  cards: SavedCardSettings.prefault({}),
  pronunciation: z
    .strictObject({
      /** In the order of priority; an empty list turns audio and transcriptions off. */
      sources: z.array(SourceName).default(["wikimedia"]),
      /** Replaces `sources` for a language. */
      sourcesByLanguage: z.record(LanguageCode, z.array(SourceName)).default({}),
      transcription: TranscriptionStyle.default("simple"),
      piper: z
        .strictObject({
          /** The voice for each language, e.g. `{ "en-GB": "en_GB-alba-medium" }`. */
          voices: z.record(LanguageCode, PiperVoice).default({}),
        })
        .prefault({}),
      wikimedia: z
        .strictObject({
          /** An email or a Wikimedia user name: Wikimedia writes there instead of blocking. */
          contact: WikimediaContact.optional(),
        })
        .prefault({}),
    })
    .prefault({}),
  log: z
    .strictObject({
      /** How many attempts to keep for `w2d why`; 0 turns the log off. */
      limit: z.int().min(0).default(500),
    })
    .prefault({}),
});
export type Config = z.infer<typeof Config>;
