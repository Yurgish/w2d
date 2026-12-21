import { z } from "zod";
import { Sense } from "./sense.schema.ts";

// Strict structured outputs require every field and forbid free-form keys, so use
// `.nullable()` instead of `.optional()`/`.default()`, and arrays instead of records.

export const EntryType = z.enum([
  "word",
  "collocation",
  "phrasal_verb",
  "idiom",
  "proverb",
  "sentence",
]);
export type EntryType = z.infer<typeof EntryType>;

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
    gender: z.enum(["m", "f", "n", "common"]).nullable(),
    article: z.string().nullable(),
    forms: z
      .array(z.object({ name: z.string(), value: z.string() }))
      .describe("Main forms, e.g. plural, past, participle"),
    literalTranslation: z.string().nullable().describe("For idioms"),
    // The prompt asks for at most 3. Gemini rejects the whole schema when this limit is too high.
    senses: z.array(Sense).max(4),
    clarification: z.object({ options: z.array(z.string()) }).nullable(),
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
    if (
      analysis.status === "needs_clarification" &&
      analysis.correctedSpelling === null &&
      analysis.clarification === null
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["clarification"],
        message:
          'Clarification or correctedSpelling is required when status is "needs_clarification"',
      });
    }
  });
export type Analysis = z.infer<typeof Analysis>;
