import { z } from "zod";

export const FormatAnswer = z.object({
  words: z.array(
    z.object({
      text: z.string().describe("the word or phrase exactly as the list has it"),
      context: z.string().nullable().describe("the sentence of the list for it, or null"),
    }),
  ),
});
export type FormatAnswer = z.infer<typeof FormatAnswer>;
