import { z } from "zod";

const Refused = z.object({ refused: z.enum(["cancelled", "unanswered"]) });
const Translations = z.array(z.array(z.string()).readonly()).readonly();

const Reading = z.object({
  /** `null` if the sources had no transcription. */
  ipa: z.string().nullable(),
  /** By sense. */
  translations: Translations,
});

/** What the user was asked and decided, not the text on the screen: that one may change. */
export const Question = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("spelling"),
    corrected: z.string(),
    answer: z.union([z.literal("accepted"), Refused]),
  }),
  z.object({
    kind: z.literal("option"),
    /** The AI wrote the question and the options. */
    question: z.string(),
    options: z.array(z.string()).readonly(),
    answer: z.union([
      z.array(z.string()).readonly(),
      // Version 0.1 let choose only one.
      z.string().transform((only) => [only]),
      Refused,
    ]),
  }),
  z.object({
    kind: z.literal("readings"),
    lemma: z.string(),
    offered: z.array(Reading).readonly(),
    answer: z.union([z.array(Reading).readonly(), Refused]),
  }),
  z.object({
    kind: z.literal("duplicate"),
    word: z.string(),
    answer: z.union([z.enum(["add", "replace", "skip"]), Refused]),
  }),
]);
export type Question = z.infer<typeof Question>;
export type Refused = z.infer<typeof Refused>;
