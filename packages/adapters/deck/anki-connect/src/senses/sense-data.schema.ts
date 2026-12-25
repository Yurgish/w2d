import { z } from "zod";

// What is inside notes that are already in Anki. It repeats `Analysis` on purpose: a change of
// what the AI gives must not change what can be read from an old note. For the same reason it
// has none of the limits that the AI has.

const StoredExample = z.object({
  text: z.string(),
  translation: z.string(),
  targetParts: z.array(z.string()),
});
export type StoredExample = z.infer<typeof StoredExample>;

const StoredSense = z.object({
  partOfSpeech: z.enum([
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
  ]),
  fixedPreposition: z.string().nullable(),
  translations: z.array(z.string()),
  definition: z.string(),
  definitionL1: z.string().nullable(),
  examples: z.array(StoredExample),
  register: z.enum(["neutral", "formal", "informal", "slang", "archaic", "vulgar", "technical"]),
  domain: z.string().nullable(),
  synonyms: z.array(z.string()),
  antonyms: z.array(z.string()),
  matchesContext: z.boolean(),
});
export type StoredSense = z.infer<typeof StoredSense>;

/** What the text of a card is made of. */
export const SenseData = z.object({
  entryType: z.enum(["word", "collocation", "phrasal_verb", "idiom", "proverb", "sentence"]),
  lemma: z.string(),
  article: z.string().nullable(),
  gender: z.enum(["m", "f", "n", "common"]).nullable(),
  forms: z.array(z.object({ name: z.string(), value: z.string() })),
  literalTranslation: z.string().nullable(),
  inputFormNote: z.string().nullable(),
  senses: z.array(StoredSense),
});
export type SenseData = z.infer<typeof SenseData>;
