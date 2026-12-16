import { Sense, TranscriptionStyle } from "@w2d/core";
import { z } from "zod";

export const HeteronymCase = z.strictObject({
  note: z.string().optional(),
  lemma: z.string().min(1),
  language: z.string(),
  senses: z
    .array(
      z.strictObject({
        ...Sense.pick({ partOfSpeech: true, translations: true, definition: true }).shape,
        /** Any of these transcriptions, or `ambiguous`. */
        expect: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
});
export type HeteronymCase = z.infer<typeof HeteronymCase>;

export const HeteronymSet = z.strictObject({
  style: TranscriptionStyle,
  cases: z.array(HeteronymCase).min(1),
});
export type HeteronymSet = z.infer<typeof HeteronymSet>;
