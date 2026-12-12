import { z } from "zod";

// This schema is sent to AI providers as JSON Schema. Strict structured outputs
// require every field to be present and forbid free-form keys, so use
// `.nullable()` instead of `.optional()`/`.default()`, and arrays instead of records.

export const PartOfSpeech = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "interjection",
  "numeral",
  "particle",
  "phrase",
  "other",
]);
export type PartOfSpeech = z.infer<typeof PartOfSpeech>;

export const Register = z.enum([
  "neutral",
  "formal",
  "informal",
  "slang",
  "archaic",
  "vulgar",
  "technical",
]);
export type Register = z.infer<typeof Register>;

export const EntryType = z.enum([
  "word",
  "collocation",
  "phrasal_verb",
  "idiom",
  "proverb",
  "sentence",
]);
export type EntryType = z.infer<typeof EntryType>;

export const Sense = z.object({
  partOfSpeech: PartOfSpeech,
  translations: z.array(z.string()).min(1).describe("In the native language, most accurate first"),
  definition: z.string().describe("Short explanation in the language being learned"),
  definitionL1: z.string().nullable().describe("Same explanation in the native language"),
  examples: z.array(z.object({ text: z.string(), translation: z.string() })).max(3),
  register: Register,
  domain: z.string().nullable().describe("Subject field, e.g. medicine, law"),
  synonyms: z.array(z.string()),
  antonyms: z.array(z.string()),
  matchesContext: z.boolean().describe("True if this is the sense used in the given context"),
});
export type Sense = z.infer<typeof Sense>;

export const Analysis = z
  .object({
    status: z.enum(["ok", "needs_clarification", "not_found"]),
    input: z.string(),
    detectedLanguage: z.string().describe("BCP 47 code"),
    confidence: z.number().min(0).max(1).describe("Confidence in detectedLanguage"),
    correctedSpelling: z.string().nullable().describe("Set only if the input has a typo"),
    entryType: EntryType,
    lemma: z.string().describe("Dictionary form"),
    inputFormNote: z
      .string()
      .nullable()
      .describe("How the input relates to the lemma, if it is an inflected form"),
    reading: z.string().nullable().describe("Furigana, pinyin, or stress marks"),
    ipa: z.string().nullable().describe("Null if not certain"),
    gender: z.enum(["m", "f", "n", "common"]).nullable(),
    article: z.string().nullable(),
    forms: z
      .array(z.object({ name: z.string(), value: z.string() }))
      .describe("Main forms, e.g. plural, past, participle"),
    literalTranslation: z.string().nullable().describe("For idioms"),
    senses: z.array(Sense).max(8),
    clarification: z.object({ question: z.string(), options: z.array(z.string()) }).nullable(),
  })
  // Not expressible in JSON Schema, so these run only when the answer is parsed.
  .superRefine((analysis, ctx) => {
    if (analysis.status === "ok" && analysis.senses.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["senses"],
        message: 'At least one sense is required when status is "ok"',
      });
    }
    if (analysis.status === "needs_clarification" && analysis.clarification === null) {
      ctx.addIssue({
        code: "custom",
        path: ["clarification"],
        message: 'Clarification is required when status is "needs_clarification"',
      });
    }
  });
export type Analysis = z.infer<typeof Analysis>;
