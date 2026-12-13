import { z } from "zod";

/** What every client passes to core, whatever the text came from. */
export const LookupInput = z.object({
  text: z.string(),
  /** Sentence the text was taken from. */
  context: z.string().optional(),
  /** The part of `text` to learn, when `text` is longer than the target. */
  highlight: z.string().optional(),
  /** BCP 47 code; detected when missing. */
  sourceLang: z.string().optional(),
  /** BCP 47 code; taken from the profile when missing. */
  targetLang: z.string().optional(),
});
export type LookupInput = z.infer<typeof LookupInput>;
