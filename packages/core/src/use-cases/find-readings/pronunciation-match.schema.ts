import { z } from "zod";

/** Numbers as in the request, starting from 1. */
export const PronunciationMatch = z.object({
  matches: z.array(
    z.object({
      sense: z.number(),
      /** The AI chooses better if it first says how the word sounds. */
      rhymesWith: z.string(),
      pronunciation: z.number().nullable().describe("null if none fits or you are not sure"),
    }),
  ),
});
export type PronunciationMatch = z.infer<typeof PronunciationMatch>;
