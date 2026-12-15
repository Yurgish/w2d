import { AnkiConnectOptions, CardOptions, NoteOptions } from "@w2d/anki";
import { primaryLanguage } from "@w2d/core";
import { ProviderId } from "@w2d/llm-openai-compatible";
import { z } from "zod";
import { languageName } from "../language/language-name.ts";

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
    .strictObject({ provider: ProviderId.default("gemini"), model: z.string().min(1).optional() })
    .prefault({}),
  anki: z
    .strictObject({
      ...AnkiConnectOptions.shape,
      /** If not set, the name comes from the language pair. */
      deck: z.string().min(1).optional(),
    })
    .prefault({}),
  note: NoteOptions.strict().prefault({}),
  cards: CardOptions.strict().prefault({}),
  history: z
    .strictObject({
      /** How many entered lines to keep between sessions; 0 keeps none. */
      limit: z.int().min(0).default(500),
    })
    .prefault({}),
});
export type Config = z.infer<typeof Config>;
