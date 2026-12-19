import { z } from "zod";

// Part of the schema sent to AI providers: see the rules in analysis.schema.ts.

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

export const Sense = z.object({
  partOfSpeech: PartOfSpeech,
  fixedPreposition: z
    .string()
    .nullable()
    .describe('Preposition that this sense always takes, e.g. "on" for "depend", otherwise null'),
  translations: z.array(z.string()).min(1).describe("In the native language, most accurate first"),
  definition: z.string().describe("Short explanation in the language being learned"),
  definitionL1: z.string().nullable().describe("Same explanation in the native language"),
  examples: z
    .array(
      z.object({
        text: z.string(),
        translation: z.string(),
        targetParts: z
          .array(z.string())
          .describe(
            'Exact pieces of `text` that form the learned item, in order, e.g. ["picked", "up"] for "She picked it up"',
          ),
      }),
    )
    .max(3),
  register: Register,
  domain: z.string().nullable().describe("Subject field, e.g. medicine, law"),
  synonyms: z.array(z.string()),
  antonyms: z.array(z.string()),
  matchesContext: z.boolean().describe("True if this is the sense used in the given context"),
});
export type Sense = z.infer<typeof Sense>;
